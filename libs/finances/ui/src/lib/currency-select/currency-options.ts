/** Currency of new accounts and securities if nothing else is known. */
export const DEFAULT_CURRENCY = 'EUR';

/** Listed first, in this order, as they are picked most often. */
export const COMMON_CURRENCIES = ['EUR', 'USD', 'CHF', 'GBP'];

export interface CurrencyOption {
  code: string;
  name: string;
  /** E.g. "EUR – Euro"; shown in the trigger and searched. */
  label: string;
}

/**
 * The ISO 4217 currencies known to the browser, named in `locale` by
 * `Intl.DisplayNames`. Common currencies come first, the rest by code.
 */
export function currencyOptions(locale: string): CurrencyOption[] {
  const names = new Intl.DisplayNames(locale, { type: 'currency' });
  const others = Intl.supportedValuesOf('currency')
    .filter(code => !COMMON_CURRENCIES.includes(code))
    .sort();
  return [...COMMON_CURRENCIES, ...others].map(code => {
    const name = names.of(code) ?? code;
    return { code, name, label: `${code} – ${name}` };
  });
}
