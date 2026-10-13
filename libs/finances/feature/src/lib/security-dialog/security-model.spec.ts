import { applyInstrument, toSecurityModel } from './security-model';

describe('security model', () => {
  it('fills in the known values of an instrument', () => {
    const model = { ...toSecurityModel({ currency: 'EUR' }), isin: 'X' };
    expect(
      applyInstrument(model, {
        provider: 'yfinance',
        symbol: 'AAPL',
        ticker: 'AAPL',
        name: 'Apple Inc.',
        currency: 'USD',
        countryCode: 'US',
        exchangeOperatingMic: 'XNAS',
        assetClass: 'EQUITY',
        assetSubClass: 'STOCK',
        price: 187.5,
      })
    ).toEqual({
      ticker: 'AAPL',
      name: 'Apple Inc.',
      currency: 'USD',
      isin: 'X',
      exchangeOperatingMic: 'XNAS',
      countryCode: 'US',
      assetClass: 'EQUITY',
      assetSubClass: 'STOCK',
      price: 187.5,
    });
  });

  it('keeps the values the instrument lacks', () => {
    const model = toSecurityModel({ currency: 'EUR' });
    expect(
      applyInstrument(model, {
        provider: 'yfinance',
        symbol: 'BTC-USD',
        ticker: 'BTC-USD',
        name: 'Bitcoin USD',
      })
    ).toEqual({ ...model, ticker: 'BTC-USD', name: 'Bitcoin USD' });
  });

  it('keeps the price if the instrument has none', () => {
    const model = { ...toSecurityModel({ currency: 'EUR' }), price: 42 };
    expect(
      applyInstrument(model, {
        provider: 'yfinance',
        symbol: 'SAP.DE',
        ticker: 'SAP',
        name: 'SAP SE',
      }).price
    ).toBe(42);
  });

  it('starts without a price', () => {
    expect(toSecurityModel(null).price).toBeNull();
  });
});
