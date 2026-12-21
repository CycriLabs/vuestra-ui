import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@vuestra/core/i18n';
import { translateCommandText } from './command-text';

describe('translateCommandText', () => {
  it('translates keys and keeps other texts as they are', () => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { pages: 'Pages', greet: 'Hello {{name}}' } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
    });
    const transloco = TestBed.inject(TranslocoService);

    expect(translateCommandText(transloco, 'pages')).toBe('Pages');
    expect(translateCommandText(transloco, 'greet', { name: 'Ada' })).toBe(
      'Hello Ada'
    );
    expect(translateCommandText(transloco, 'Website relaunch')).toBe(
      'Website relaunch'
    );
  });
});
