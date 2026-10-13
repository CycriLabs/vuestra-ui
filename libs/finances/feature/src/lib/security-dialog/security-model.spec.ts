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
});
