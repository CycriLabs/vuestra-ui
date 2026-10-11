import { COMMON_CURRENCIES, currencyOptions } from './currency-options';

describe('currencyOptions', () => {
  it('lists the common currencies first', () => {
    const codes = currencyOptions('en').map(option => option.code);

    expect(codes.slice(0, COMMON_CURRENCIES.length)).toEqual(COMMON_CURRENCIES);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it('sorts the other currencies by code', () => {
    const others = currencyOptions('en')
      .slice(COMMON_CURRENCIES.length)
      .map(option => option.code);

    expect(others).toEqual([...others].sort());
    expect(others).toContain('JPY');
  });

  it('labels currencies with code and localized name', () => {
    const usd = (locale: string) =>
      currencyOptions(locale).find(option => option.code === 'USD');

    expect(usd('en')).toEqual({
      code: 'USD',
      name: 'US Dollar',
      label: 'USD – US Dollar',
    });
    expect(usd('de')?.name).toBe('US-Dollar');
  });
});
