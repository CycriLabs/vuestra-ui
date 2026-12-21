import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import {
  EnvironmentConfig,
  provideEnvironmentConfig,
} from '@vuestra/core/environment-config';
import { loadI18nScope } from './providers';

describe('loadI18nScope', () => {
  it('loads the translations of the scope for the active language', async () => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {}, de: {} },
          translocoConfig: { availableLangs: ['en', 'de'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideEnvironmentConfig({
          languages: ['en', 'de'],
          defaultLanguage: 'en',
        } as EnvironmentConfig),
      ],
    });
    const transloco = TestBed.inject(TranslocoService);
    transloco.setActiveLang('de');
    const fileLoader = vi.fn((lang: string) =>
      Promise.resolve({ title: `Titel (${lang})` })
    );

    await TestBed.runInInjectionContext(() =>
      loadI18nScope('projects', fileLoader)
    );

    expect(fileLoader).toHaveBeenCalledWith('de');
    expect(transloco.translate('projects.title')).toBe('Titel (de)');
  });
});
