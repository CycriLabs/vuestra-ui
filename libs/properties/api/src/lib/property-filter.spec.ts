import { PropertyDefinition } from './property-definition';
import {
  countPropertyFilters,
  decodeOptionsFilter,
  decodeRangeFilter,
  encodeOptionsFilter,
  encodeRangeFilter,
  fromPropertyFilterParams,
  matchesPropertyFilter,
  matchesPropertyFilters,
  toPropertyFilterParams,
} from './property-filter';

const MONITOR: PropertyDefinition = {
  key: 'monitor',
  name: 'Monitor',
  type: 'CHECKBOX',
};
const SCREEN: PropertyDefinition = {
  key: 'screen',
  name: 'Screen size',
  type: 'NUMBER',
  unit: 'inch',
};
const ZONE: PropertyDefinition = {
  key: 'zone',
  name: 'Zone',
  type: 'SELECT',
  options: [
    { value: 'quiet', label: 'Quiet' },
    { value: 'team', label: 'Team' },
  ],
};
const DOCKING: PropertyDefinition = {
  key: 'docking',
  name: 'Docking',
  type: 'MULTI_SELECT',
  options: [
    { value: 'usb-c', label: 'USB-C' },
    { value: 'hdmi', label: 'HDMI' },
  ],
};
const NOTE: PropertyDefinition = { key: 'note', name: 'Note', type: 'TEXT' };
const SINCE: PropertyDefinition = { key: 'since', name: 'Since', type: 'DATE' };
const COLOR: PropertyDefinition = {
  key: 'color',
  name: 'Color',
  type: 'COLOR',
};

describe('property filters', () => {
  it('encodes and decodes ranges', () => {
    expect(encodeRangeFilter(24, null)).toBe('24..');
    expect(encodeRangeFilter(null, '2026-12-31')).toBe('..2026-12-31');
    expect(encodeRangeFilter(1, 5)).toBe('1..5');
    expect(encodeRangeFilter(null, '')).toBeNull();
    expect(decodeRangeFilter('24..')).toEqual({ min: '24', max: null });
    expect(decodeRangeFilter('..5')).toEqual({ min: null, max: '5' });
    expect(decodeRangeFilter('7')).toEqual({ min: '7', max: '7' });
    expect(decodeRangeFilter(null)).toEqual({ min: null, max: null });
  });

  it('encodes and decodes options', () => {
    expect(encodeOptionsFilter(['a', 'b'])).toBe('a,b');
    expect(encodeOptionsFilter([])).toBeNull();
    expect(decodeOptionsFilter('a,b')).toEqual(['a', 'b']);
    expect(decodeOptionsFilter('')).toEqual([]);
  });

  it('converts filters to and from query parameters', () => {
    expect(toPropertyFilterParams({ monitor: 'true', zone: '' })).toEqual({
      'prop.monitor': 'true',
    });
    expect(
      fromPropertyFilterParams({
        'prop.monitor': 'true',
        'prop.zone': '',
        date: '2026-11-09',
      })
    ).toEqual({ monitor: 'true' });
  });

  it('matches checkboxes', () => {
    expect(matchesPropertyFilter(MONITOR, true, 'true')).toBe(true);
    expect(matchesPropertyFilter(MONITOR, undefined, 'true')).toBe(false);
    expect(matchesPropertyFilter(MONITOR, undefined, 'false')).toBe(true);
  });

  it('matches numbers and dates within the range', () => {
    expect(matchesPropertyFilter(SCREEN, 27, '24..')).toBe(true);
    expect(matchesPropertyFilter(SCREEN, 22, '24..')).toBe(false);
    expect(matchesPropertyFilter(SCREEN, 27, '27')).toBe(true);
    expect(matchesPropertyFilter(SCREEN, undefined, '24..')).toBe(false);
    expect(matchesPropertyFilter(SINCE, '2026-03-01', '2026-01-01..')).toBe(
      true
    );
    expect(matchesPropertyFilter(SINCE, '2025-03-01', '2026-01-01..')).toBe(
      false
    );
  });

  it('matches selections', () => {
    expect(matchesPropertyFilter(ZONE, 'quiet', 'quiet,team')).toBe(true);
    expect(matchesPropertyFilter(ZONE, 'team', 'quiet')).toBe(false);
    expect(matchesPropertyFilter(DOCKING, ['hdmi'], 'usb-c,hdmi')).toBe(true);
    expect(matchesPropertyFilter(DOCKING, ['hdmi'], 'usb-c')).toBe(false);
  });

  it('matches contained text, ignoring the case', () => {
    expect(matchesPropertyFilter(NOTE, 'Next to the Window', 'window')).toBe(
      true
    );
    expect(matchesPropertyFilter(NOTE, 'Corner', 'window')).toBe(false);
  });

  it('matches all filters, ignoring unknown keys and colors', () => {
    const definitions = [MONITOR, SCREEN, COLOR];
    const values = { monitor: true, screen: 27, color: '#000000' };

    expect(
      matchesPropertyFilters(definitions, values, {
        monitor: 'true',
        screen: '24..',
        color: '#ffffff',
        unknown: 'x',
      })
    ).toBe(true);
    expect(
      matchesPropertyFilters(definitions, values, { screen: '30..' })
    ).toBe(false);
    expect(matchesPropertyFilters(definitions, undefined, {})).toBe(true);
  });

  it('counts the filters of the definitions', () => {
    expect(
      countPropertyFilters([MONITOR, COLOR], {
        monitor: 'true',
        color: '#fff',
        unknown: 'x',
      })
    ).toBe(1);
  });
});
