import { ApiError } from '@vuestra/core/http';
import { propertyErrorMessages } from './property-errors';

describe('propertyErrorMessages', () => {
  const translations: Record<string, string> = {
    'properties.errors.PROPERTY_OUT_OF_RANGE': 'Out of range: {{ value }}',
  };
  const translate = (key: string, params: Record<string, unknown>) =>
    translations[key]?.replace('{{ value }}', String(params['value'])) ?? key;

  it('translates the property errors with their value', () => {
    const error = new ApiError('Validation failed', 400, [
      { code: 'PROPERTY_OUT_OF_RANGE', message: 'too big', value: 99 },
      { code: 'FLOOR_PLAN_NAME_DUPLICATE', message: 'duplicate' },
    ]);

    expect(propertyErrorMessages(error, translate)).toEqual([
      'Out of range: 99',
    ]);
  });

  it('keeps the message of codes without translation', () => {
    const error = new ApiError('Validation failed', 400, [
      { code: 'PROPERTY_SOMETHING_NEW', message: 'Something new' },
    ]);

    expect(propertyErrorMessages(error, translate)).toEqual(['Something new']);
  });

  it('is empty without property errors', () => {
    expect(propertyErrorMessages(new ApiError('Boom', 500), translate)).toEqual(
      []
    );
  });
});
