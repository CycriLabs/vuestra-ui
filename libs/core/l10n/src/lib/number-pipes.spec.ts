import { ChangeDetectorRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoCurrencyPipe, TranslocoDecimalPipe } from './number-pipes';
import { provideL10n } from './providers';

describe('number pipes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: {} })],
      providers: [
        provideL10n({ langToLocaleMapping: { en: 'de-DE' } }),
        { provide: ChangeDetectorRef, useValue: { markForCheck: vi.fn() } },
      ],
    });
  });

  const create = <T>(pipe: new () => T) =>
    TestBed.runInInjectionContext(() => new pipe());

  it('formats currencies in the active locale', () => {
    expect(
      create(TranslocoCurrencyPipe).transform(1234.5, 'symbol', {}, 'EUR')
    ).toBe('1.234,50 €');
  });

  it('renders nullish values as an empty string', () => {
    expect(create(TranslocoCurrencyPipe).transform(null)).toBe('');
    expect(create(TranslocoDecimalPipe).transform(undefined)).toBe('');
  });
});
