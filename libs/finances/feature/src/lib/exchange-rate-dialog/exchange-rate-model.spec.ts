import { ApiError } from '@vuestra/core/http';
import { ExchangeRateDto } from '@vuestra/finances/api';
import {
  normalizeRate,
  rateError,
  rateToString,
  toExchangeRateModel,
  toServerErrors,
  toSetExchangeRate,
} from './exchange-rate-model';

const RATE: ExchangeRateDto = {
  id: 'rate-1',
  fromCurrency: 'EUR',
  toCurrency: 'USD',
  date: '2026-10-16',
  rate: 1.085,
  source: 'SYNCHRONIZED',
  creator: 'alice',
  created: '2026-10-16T17:00:00',
  updated: '2026-10-16T17:00:00',
};

describe('exchange-rate model', () => {
  describe('toExchangeRateModel', () => {
    it('fills in the values of the rate to edit', () => {
      const model = toExchangeRateModel({ entity: RATE });

      expect(model).toEqual({
        fromCurrency: 'EUR',
        toCurrency: 'USD',
        date: new Date(2026, 9, 16),
        rate: '1.085',
      });
    });

    it('starts a new rate from the base currency of the synchronization', () => {
      const model = toExchangeRateModel({ baseCurrency: 'CHF' });

      expect(model.fromCurrency).toBe('CHF');
      expect(model.toCurrency).toBe('');
      expect(model.rate).toBe('');
    });

    it('starts a new rate from the default currency', () => {
      expect(toExchangeRateModel(null).fromCurrency).toBe('EUR');
    });
  });

  describe('rateToString', () => {
    it.each([
      [1.085, '1.085'],
      [1.0850123456, '1.0850123456'],
      [0.0000001, '0.0000001'],
      [159.87, '159.87'],
      [100, '100'],
    ])('writes %s as %s', (rate, text) => {
      expect(rateToString(rate)).toBe(text);
    });
  });

  describe('rateError', () => {
    it.each(['1.085', '1,085', ' 0.5 ', '100', '123456789.0123456789'])(
      'accepts %s',
      rate => {
        expect(rateError(rate)).toBeNull();
      }
    );

    it.each([
      ['abc', 'format'],
      ['1.2.3', 'format'],
      ['-1', 'format'],
      ['1e-3', 'format'],
      ['0', 'positive'],
      ['0.000', 'positive'],
      ['1.12345678901', 'scale'],
      ['1234567890', 'precision'],
    ])('rejects %s as %s', (rate, error) => {
      expect(rateError(rate)).toBe(error);
    });
  });

  it('normalizes a decimal comma', () => {
    expect(normalizeRate(' 1,0850 ')).toBe('1.0850');
  });

  it('sends the rate as entered, without floating point rounding', () => {
    const payload = toSetExchangeRate({
      fromCurrency: 'EUR',
      toCurrency: 'USD',
      date: new Date(2026, 9, 16),
      rate: '0,1000000001',
    });

    expect(payload).toEqual({
      fromCurrency: 'EUR',
      toCurrency: 'USD',
      date: '2026-10-16',
      rate: '0.1000000001',
    });
  });

  describe('toServerErrors', () => {
    it('assigns the details to the fields they name', () => {
      const error = new ApiError('Validation failed.', 400, [
        { message: 'must be greater than 0', source: 'rate' },
        { message: 'Invalid currency code', source: 'set.payload.toCurrency' },
        { message: 'Something else', source: 'other' },
      ]);

      expect(toServerErrors(error, 'unreachable')).toEqual([
        { field: 'rate', message: 'must be greater than 0' },
        { field: 'toCurrency', message: 'Invalid currency code' },
        { field: null, message: 'Something else' },
      ]);
    });

    it('reports an error without details as a whole', () => {
      const error = new ApiError(
        'An exchange rate needs two different currencies',
        400
      );

      expect(toServerErrors(error, 'unreachable')).toEqual([
        {
          field: null,
          message: 'An exchange rate needs two different currencies',
        },
      ]);
    });

    it('explains a server that cannot be reached', () => {
      const error = new ApiError('(undefined) undefined - Failed to fetch', 0);

      expect(toServerErrors(error, 'unreachable')).toEqual([
        { field: null, message: 'unreachable' },
      ]);
    });
  });
});
