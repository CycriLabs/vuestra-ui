import {
  EMPTY_FILTER,
  parseDay,
  parseSort,
  toExecutionQueryParams,
} from './batch-executions-params';

describe('toExecutionQueryParams', () => {
  it('maps the filter, page and sort', () => {
    const from = new Date(2026, 10, 1);
    const to = new Date(2026, 10, 12);

    expect(
      toExecutionQueryParams(
        {
          jobName: 'exchange-rate-sync',
          status: 'FAILED',
          source: 'SCHEDULED',
          scheduleId: 'schedule-1',
          from,
          to,
        },
        {
          pageIndex: 3,
          pageSize: 10,
          sort: { columnId: 'executionId', direction: 'asc' },
        }
      )
    ).toEqual({
      jobName: 'exchange-rate-sync',
      status: 'FAILED',
      source: 'SCHEDULED',
      scheduleId: 'schedule-1',
      // the local days, the last one included
      createdFrom: new Date(2026, 10, 1).toISOString(),
      createdTo: new Date(2026, 10, 13).toISOString(),
      $top: 10,
      $skip: 20,
      $sort: ['executionId,asc'],
    });
  });

  it('leaves out an empty filter', () => {
    expect(
      toExecutionQueryParams(EMPTY_FILTER, {
        pageIndex: 1,
        pageSize: 25,
        sort: null,
      })
    ).toEqual({
      jobName: undefined,
      status: undefined,
      source: undefined,
      scheduleId: undefined,
      createdFrom: undefined,
      createdTo: undefined,
      $top: 25,
      $skip: 0,
      $sort: undefined,
    });
  });
});

describe('parseSort', () => {
  it('accepts the sortable columns', () => {
    expect(parseSort('status,asc')).toEqual({
      columnId: 'status',
      direction: 'asc',
    });
  });

  it.each([null, 'duration,asc', 'status', 'status,up'])('rejects %s', value =>
    expect(parseSort(value)).toBeNull()
  );
});

describe('parseDay', () => {
  it('reads a local day', () => {
    expect(parseDay('2026-11-12')).toEqual(new Date(2026, 10, 12));
  });

  it.each([null, '', '12.11.2026', '2026-13-01'])('rejects %s', value =>
    expect(parseDay(value)).toBeNull()
  );
});
