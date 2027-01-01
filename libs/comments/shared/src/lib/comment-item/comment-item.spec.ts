import { TestBed } from '@angular/core/testing';
import { CommentDto } from '@vuestra/comments/api';
import {
  expectRequest,
  provideHttpTesting,
  settleFixture,
} from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { CommentItem } from './comment-item';

describe('CommentItem', () => {
  it('shows the name of an author without last name', async () => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
      ],
    });
    const fixture = TestBed.createComponent(CommentItem);
    fixture.componentRef.setInput('comment', {
      creator: 'alice',
      created: '2026-12-20T10:00:00Z',
      content: 'Looks good',
    } as CommentDto);
    fixture.detectChanges();

    const request = await expectRequest(r => r.url.endsWith('/alice'));
    request.flush({ id: 'alice', firstName: 'Alice' });
    await settleFixture(fixture);

    expect(
      fixture.nativeElement.querySelector('.font-semibold').textContent
    ).toBe('Alice');
  });
});
