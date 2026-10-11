import { LenientNumberTransformer } from './number-transformer';

describe('LenientNumberTransformer', () => {
  const transformer = new LenientNumberTransformer();

  it('formats currencies in the given locale', () => {
    expect(
      transformer.transform(1234.5, 'currency', 'de-DE', { currency: 'EUR' })
    ).toBe('1.234,50\u00a0€');
  });

  it('falls back to the raw code for invalid currencies', () => {
    expect(
      transformer.transform(1234.5, 'currency', 'de-DE', { currency: 'Euro' })
    ).toBe('1.234,50\u00a0Euro');
  });

  it('formats decimals in the given locale', () => {
    expect(transformer.transform(1234.5, 'decimal', 'de-DE', {})).toBe(
      '1.234,5'
    );
  });
});
