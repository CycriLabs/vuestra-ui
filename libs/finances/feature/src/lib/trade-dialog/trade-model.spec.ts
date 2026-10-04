import { toCreateTrade, toTradeModel, tradeAmount } from './trade-model';

const security = {
  id: 's1',
  ticker: 'VWCE',
  name: 'All-World',
  currency: 'EUR',
};

describe('trade model', () => {
  it('pays buys and their fee from the cash', () => {
    const model = { ...toTradeModel('BUY', security, 5, 110.5), fee: 1 };
    expect(tradeAmount(model)).toBe(-553.5);
  });

  it('credits sales and dividends less the fee', () => {
    expect(
      tradeAmount({ ...toTradeModel('SELL', security, 2, 120), fee: 1 })
    ).toBe(239);
    expect(tradeAmount(toTradeModel('DIVIDEND', security, 10, 0.25))).toBe(2.5);
  });

  it('sends the date as local date and omits empty values', () => {
    const model = {
      ...toTradeModel('BUY', security, 1, 100),
      date: new Date(2026, 9, 4, 23, 30),
      notes: '  ',
    };
    expect(toCreateTrade(model, security)).toEqual({
      securityId: 's1',
      type: 'BUY',
      date: '2026-10-04',
      qty: 1,
      price: 100,
      fee: null,
      notes: null,
    });
  });
});
