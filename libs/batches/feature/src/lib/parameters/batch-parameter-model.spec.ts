import { ApiError } from '@vuestra/core/http';
import { parameter } from '../testing/batch-fixtures';
import {
  createParameterValues,
  formatParameterValue,
  fullMatch,
  parseParameterValue,
  toParameterServerErrors,
  toParameterStrings,
} from './batch-parameter-model';

const INTEGER = parameter({ name: 'days', type: 'INTEGER' });
const DECIMAL = parameter({ name: 'factor', type: 'DECIMAL' });
const BOOLEAN = parameter({ name: 'dryRun', type: 'BOOLEAN' });
const DATE = parameter({ name: 'since', type: 'DATE' });
const DATETIME = parameter({ name: 'at', type: 'DATETIME' });
const STRING = parameter({ name: 'currency', type: 'STRING' });

describe('parseParameterValue', () => {
  it('reads the values of every type', () => {
    expect(parseParameterValue(INTEGER, '42')).toBe(42);
    expect(parseParameterValue(DECIMAL, '12.5')).toBe(12.5);
    expect(parseParameterValue(BOOLEAN, 'true')).toBe(true);
    expect(parseParameterValue(BOOLEAN, null)).toBe(false);
    expect(parseParameterValue(DATE, '2026-11-12')).toEqual(
      new Date(2026, 10, 12)
    );
    expect(parseParameterValue(DATETIME, '2026-11-12T08:00:00Z')).toEqual(
      new Date(Date.UTC(2026, 10, 12, 8))
    );
    expect(parseParameterValue(STRING, 'EUR')).toBe('EUR');
  });

  it('leaves blank and invalid values unset', () => {
    expect(parseParameterValue(INTEGER, '')).toBeNull();
    expect(parseParameterValue(INTEGER, 'many')).toBeNull();
    expect(parseParameterValue(DATE, '12.11.2026')).toBeNull();
    expect(parseParameterValue(DATETIME, null)).toBeNull();
    expect(parseParameterValue(STRING, null)).toBe('');
  });
});

describe('formatParameterValue', () => {
  it('writes the values as the backend expects them', () => {
    expect(formatParameterValue(INTEGER, 42)).toBe('42');
    expect(formatParameterValue(DECIMAL, 0.0000001)).toBe('0.0000001');
    expect(formatParameterValue(BOOLEAN, false)).toBe('false');
    expect(formatParameterValue(DATE, new Date(2026, 10, 12))).toBe(
      '2026-11-12'
    );
    expect(
      formatParameterValue(DATETIME, new Date(Date.UTC(2026, 10, 12, 8)))
    ).toBe('2026-11-12T08:00:00Z');
    expect(formatParameterValue(STRING, 'EUR')).toBe('EUR');
  });

  it('leaves out unset values', () => {
    expect(formatParameterValue(INTEGER, null)).toBeNull();
    expect(formatParameterValue(STRING, '')).toBeNull();
  });
});

describe('createParameterValues', () => {
  it('prefers the given values over the defaults', () => {
    const parameters = [
      parameter({ name: 'days', type: 'INTEGER', defaultValue: '7' }),
      parameter({ name: 'since', type: 'DATE', defaultValue: null }),
      parameter({ name: 'currency', type: 'STRING', defaultValue: 'EUR' }),
    ];

    expect(createParameterValues(parameters)).toEqual({
      days: 7,
      since: null,
      currency: 'EUR',
    });
    expect(createParameterValues(parameters, { currency: 'USD' })).toEqual({
      days: 7,
      since: null,
      currency: 'USD',
    });
  });
});

describe('toParameterStrings', () => {
  it('sends the values that are set', () => {
    expect(
      toParameterStrings([INTEGER, DATE, STRING, BOOLEAN], {
        days: 30,
        since: null,
        currency: '',
        dryRun: true,
      })
    ).toEqual({ days: '30', dryRun: 'true' });
  });
});

describe('fullMatch', () => {
  it('matches the whole value', () => {
    const regex = fullMatch('[A-Z]{3}');
    expect(regex?.test('EUR')).toBe(true);
    expect(regex?.test('EURO')).toBe(false);
  });

  it('gives up on expressions JavaScript does not understand', () => {
    expect(fullMatch('[A-Z')).toBeNull();
  });
});

describe('toParameterServerErrors', () => {
  const parameters = [INTEGER, DATE];

  it('assigns messages that name a parameter to it', () => {
    const error = new ApiError('Validation failed.', 400, [
      { message: 'Parameter "days" must be at most 30.' },
      { message: 'must not be in the future', source: 'parameters.since' },
      { message: 'Job "x" is already running (execution 12).' },
    ]);

    expect(toParameterServerErrors(error, parameters, 'offline')).toEqual([
      { name: 'days', message: 'Parameter "days" must be at most 30.' },
      { name: 'since', message: 'must not be in the future' },
      { name: null, message: 'Job "x" is already running (execution 12).' },
    ]);
  });

  it('reports an error without details as a whole', () => {
    const error = new ApiError('Parameter "days" is required.', 400);

    expect(toParameterServerErrors(error, parameters, 'offline')).toEqual([
      { name: 'days', message: 'Parameter "days" is required.' },
    ]);
  });

  it('reports a server that cannot be reached', () => {
    expect(
      toParameterServerErrors(new ApiError('', 0), parameters, 'offline')
    ).toEqual([{ name: null, message: 'offline' }]);
  });
});
