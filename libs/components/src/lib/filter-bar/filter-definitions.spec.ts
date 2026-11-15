import {
  dateFilter,
  dateRangeFilter,
  multiSelectFilter,
  parseDay,
  searchFilter,
  selectFilter,
  valueFilter,
} from './filter-definitions';

const options = () => [];

describe('filter definitions', () => {
  it('trims the search and leaves out an empty one', () => {
    const filter = searchFilter({ label: 'search' });

    expect(filter.parse(null)).toBe('');
    expect(filter.parse(' desk ')).toBe('desk');
    expect(filter.stringify(' desk ')).toBe('desk');
    expect(filter.stringify('  ')).toBeNull();
  });

  it('ignores unknown values of a select', () => {
    const filter = selectFilter({
      label: 'status',
      options,
      values: ['OPEN', 'DONE'],
    });

    expect(filter.parse('DONE')).toBe('DONE');
    expect(filter.parse('LATER')).toBeNull();
    expect(filter.stringify(null)).toBeNull();
  });

  it('accepts any value of a select without known values', () => {
    expect(selectFilter({ label: 'job', options }).parse('sync')).toBe('sync');
  });

  it('keeps the known values of a multi select comma separated', () => {
    const filter = multiSelectFilter({
      label: 'type',
      options,
      values: ['BUG', 'STORY'],
    });

    expect(filter.parse('BUG,EPIC,STORY')).toEqual(['BUG', 'STORY']);
    expect(filter.parse(null)).toEqual([]);
    expect(filter.stringify(['BUG', 'STORY'])).toBe('BUG,STORY');
    expect(filter.stringify([])).toBeNull();
  });

  it('keeps a day as local day', () => {
    const filter = dateFilter({ label: 'due' });

    expect(filter.parse('2026-11-12')).toEqual(new Date(2026, 10, 12));
    expect(filter.stringify(new Date(2026, 0, 5, 13, 30))).toBe('2026-01-05');
    expect(filter.stringify(null)).toBeNull();
  });

  it.each([null, '', '2026-11', '2026-02-30', '12.11.2026'])(
    'rejects the day %s',
    value => expect(parseDay(value)).toBeNull()
  );

  it('keeps a range of days, open at either end', () => {
    const filter = dateRangeFilter({ label: 'created' });
    const start = new Date(2026, 10, 1);
    const end = new Date(2026, 10, 12);

    expect(filter.parse('2026-11-01..2026-11-12')).toEqual({ start, end });
    expect(filter.parse('2026-11-01..')).toEqual({ start, end: null });
    expect(filter.parse('..2026-11-12')).toEqual({ start: null, end });
    expect(filter.stringify({ start, end })).toBe('2026-11-01..2026-11-12');
    expect(filter.stringify({ start: null, end })).toBe('..2026-11-12');
    expect(filter.stringify({ start: null, end: null })).toBeNull();
  });

  it.each([null, '..', '2026-11-01', '2026-11-01..x..y', 'x..y'])(
    'rejects the range %s',
    value =>
      expect(dateRangeFilter({ label: 'created' }).parse(value)).toBeNull()
  );

  it('keeps a value without control', () => {
    const filter = valueFilter();

    expect(filter.parse('schedule-1')).toBe('schedule-1');
    expect(filter.parse(null)).toBeNull();
  });
});
