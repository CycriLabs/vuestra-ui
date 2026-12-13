import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CommentDto } from '@vuestra/comments/api';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { issueBusinessId, ProjectComments } from './project-comments';

function comment(id: string, issueId: string, content: string): CommentDto {
  return {
    id,
    businessType: 'ISSUE',
    businessIdentifier: `my-project#${issueId}`,
    status: 2,
    content,
    creator: 'user',
    created: '2026-01-01T10:00:00',
    updated: '2026-01-01T10:00:00',
  };
}

describe('issueBusinessId', () => {
  it('should extract the issue business id of a comment', () => {
    expect(issueBusinessId(comment('1', 'PRJ-12', 'Hello'))).toBe('PRJ-12');
  });

  it('should keep identifiers without a project prefix', () => {
    expect(
      issueBusinessId({ ...comment('1', '', ''), businessIdentifier: 'PRJ-3' })
    ).toBe('PRJ-3');
  });
});

describe('ProjectComments', () => {
  let fixture: ComponentFixture<ProjectComments>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {} } })],
      providers: [
        provideRouter([]),
        provideHttpTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
      ],
    });

    fixture = TestBed.createComponent(ProjectComments);
    fixture.componentRef.setInput('projectSlug', 'my-project');
  });

  function query<T extends Element = HTMLElement>(selector: string): T[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  it('should link each comment to its issue', () => {
    fixture.componentRef.setInput('comments', {
      data: [
        comment('1', 'PRJ-1', 'First comment'),
        comment('2', 'PRJ-2', 'Second comment'),
      ],
      meta: { count: 2, filterCount: 2, totalCount: 2 },
    });
    // whenStable() would wait for the avatar queries, which stay unanswered
    fixture.detectChanges();

    const links = query<HTMLAnchorElement>('a');
    expect(links.map(link => link.getAttribute('href'))).toEqual([
      '/projects/my-project/issues/PRJ-1',
      '/projects/my-project/issues/PRJ-2',
    ]);
    expect(fixture.nativeElement.textContent).toContain('Second comment');
    expect(query('p.text-muted-foreground')).toHaveLength(0);
  });

  it('should show a muted line without comments', () => {
    fixture.componentRef.setInput('comments', {
      data: [],
      meta: { count: 0, filterCount: 0, totalCount: 0 },
    });
    // whenStable() would wait for the avatar queries, which stay unanswered
    fixture.detectChanges();

    expect(query('p.text-muted-foreground')).toHaveLength(1);
  });
});
