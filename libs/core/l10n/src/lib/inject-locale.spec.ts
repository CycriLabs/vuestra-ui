import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { injectLocale } from './inject-locale';
import { provideL10n } from './providers';

describe('injectLocale', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: {} })],
      providers: [provideL10n({ langToLocaleMapping: { en: 'de-DE' } })],
    });
  });

  it('tracks the active locale', () => {
    const locale = TestBed.runInInjectionContext(() => injectLocale());
    expect(locale()).toBe('de-DE');

    TestBed.inject(TranslocoLocaleService).setLocale('en-US');
    expect(locale()).toBe('en-US');
  });
});
