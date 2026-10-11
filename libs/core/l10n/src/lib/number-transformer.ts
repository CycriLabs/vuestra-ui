import {
  DefaultNumberTransformer,
  TranslocoNumberTransformer,
} from '@jsverse/transloco-locale';

/**
 * Formats numbers like the default transformer, but falls back to a plain
 * decimal followed by the raw code when the currency isn't a valid ISO 4217
 * code, which `Intl.NumberFormat` rejects with a `RangeError`.
 */
export class LenientNumberTransformer implements TranslocoNumberTransformer {
  private readonly transformer = new DefaultNumberTransformer();

  transform(
    value: number | string,
    type: Parameters<TranslocoNumberTransformer['transform']>[1],
    locale: string,
    options: Intl.NumberFormatOptions
  ): string {
    try {
      return this.transformer.transform(value, type, locale, options);
    } catch (error) {
      if (type !== 'currency' || !(error instanceof RangeError)) {
        throw error;
      }

      const amount = this.transformer.transform(value, 'decimal', locale, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

      return amount && options.currency
        ? `${amount}\u00a0${options.currency}`
        : amount;
    }
  }
}
