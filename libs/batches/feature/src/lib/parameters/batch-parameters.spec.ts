import { ApiError } from '@vuestra/core/http';
import { parameter } from '../testing/batch-fixtures';
import {
  createParameterValues,
  fullMatch,
  toParameterServerErrors,
  toParameterValues,
} from './batch-parameters';

const PARAMETERS = [
  parameter({ key: 'startDate', name: 'Start date', type: 'DATE' }),
  parameter({
    key: 'force',
    name: 'Force',
    type: 'CHECKBOX',
    defaultValue: false,
  }),
  parameter({
    key: 'securityIds',
    name: 'Securities',
    type: 'TEXT',
    pattern: '[0-9a-f-]{36}',
  }),
];

const translate = (key: string, params?: Record<string, unknown>) =>
  key === 'properties.errors.PROPERTY_OUT_OF_RANGE'
    ? `The value ${params?.['value']} is outside the allowed range.`
    : key;

describe('batch parameters', () => {
  it('matches a pattern only as a whole', () => {
    expect(fullMatch('[a-z]+')?.test('abc')).toBe(true);
    expect(fullMatch('[a-z]+')?.test('abc1')).toBe(false);
    expect(fullMatch('(?<=x)[')).toBeNull();
  });

  it('fills the values with the given ones, else the defaults', () => {
    expect(createParameterValues(PARAMETERS)).toEqual({
      startDate: null,
      force: false,
      securityIds: '',
    });
    expect(
      createParameterValues(PARAMETERS, {
        force: true,
        startDate: '2026-11-01',
      })
    ).toEqual({ startDate: '2026-11-01', force: true, securityIds: '' });
  });

  it('sends only the non-empty values of the given parameters', () => {
    expect(
      toParameterValues(PARAMETERS.slice(0, 2), {
        startDate: '',
        force: false,
        securityIds: 'ignored',
      })
    ).toEqual({ force: false });
  });

  it('assigns backend errors to their parameters by source', () => {
    const error = new ApiError('Validation failed.', 400, [
      {
        code: 'PROPERTY_OUT_OF_RANGE',
        message: 'The value of "Days" is not between 1 and 30.',
        source: 'parameters.force',
        value: 31,
      },
      {
        message: 'Parameter "securityIds" must match the pattern.',
        source: 'parameters.securityIds',
      },
      { message: 'Job "x" has no parameter "y".', source: 'parameters.y' },
      { message: 'The job is already running.' },
    ]);

    expect(toParameterServerErrors(error, PARAMETERS, translate)).toEqual([
      { key: 'force', message: 'The value 31 is outside the allowed range.' },
      {
        key: 'securityIds',
        message: 'Parameter "securityIds" must match the pattern.',
      },
      { key: null, message: 'Job "x" has no parameter "y".' },
      { key: null, message: 'The job is already running.' },
    ]);
  });

  it('tells when the server cannot be reached', () => {
    expect(
      toParameterServerErrors(new ApiError('', 0), PARAMETERS, translate)
    ).toEqual([{ key: null, message: 'batches.errors.unreachable' }]);
  });
});
