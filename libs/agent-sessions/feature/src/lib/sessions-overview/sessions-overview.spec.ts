import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AgentSessionsApiService } from '@vuestra/agent-sessions/data-access';
import { Select } from '@vuestra/components/select';
import {
  EnvironmentConfig,
  provideEnvironmentConfig,
} from '@vuestra/core/environment-config';
import { ApiError } from '@vuestra/core/http';
import {
  provideHttpTesting,
  QUERY_TIMEOUT,
  settleFixture,
} from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { IssuesApiService } from '@vuestra/projects/data-access';
import { of, throwError } from 'rxjs';
import { By } from '@angular/platform-browser';
import en from '../../i18n/en.json';
import { listOf, SESSION } from '../testing';
import { LinkFilter } from './link-filter';
import { SessionsOverview } from './sessions-overview';

const ISSUE = {
  id: 'i1',
  businessId: 'WEB-12',
  title: 'Login',
  project: { slug: 'web' },
};

// jsdom does not scroll
Element.prototype.scrollIntoView ??= () => undefined;

describe('SessionsOverview', () => {
  let harness: RouterTestingHarness;
  const read = vi.fn();
  const issues = { read: vi.fn(), readOne: vi.fn() };

  const page = () => harness.routeNativeElement as HTMLElement;
  const settle = () => settleFixture(harness.fixture);

  async function open(query = '') {
    await harness.navigateByUrl(`/agent-sessions${query}`);
    harness.fixture.detectChanges();
    await settle();
  }

  beforeEach(async () => {
    vi.resetAllMocks();
    read.mockReturnValue(of(listOf([SESSION])));
    issues.read.mockReturnValue(of(listOf([ISSUE])));
    issues.readOne.mockReturnValue(of(ISSUE));
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { agentSessions: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        // the i18n scopes of shared components read the languages
        provideEnvironmentConfig({
          languages: ['en'],
          defaultLanguage: 'en',
        } as EnvironmentConfig),
        provideHttpTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        provideRouter([
          { path: 'agent-sessions', component: SessionsOverview },
        ]),
        { provide: AgentSessionsApiService, useValue: { read } },
        { provide: IssuesApiService, useValue: issues },
      ],
    });
    harness = await RouterTestingHarness.create();
  });

  it('should list the sessions, the last started first', async () => {
    read.mockReturnValue(
      of(
        listOf([
          {
            ...SESSION,
            agentRole: 'backend',
            status: 'COMPLETED',
            endTime: '2026-11-02T10:15:00Z',
            links: [
              {
                type: 'GITHUB_PULL_REQUEST',
                url: 'https://github.com/acme/shop/pull/7',
              },
              { type: 'VUESTRA_ISSUE', issueId: 'i1' },
              {
                type: 'GITHUB_ISSUE',
                url: 'https://github.com/acme/shop/issues/3',
              },
            ],
          },
        ])
      )
    );
    await open();

    expect(read).toHaveBeenCalledWith({
      $top: 25,
      $skip: 0,
      $sort: ['startTime,desc'],
    });
    const text = page().textContent;
    expect(text).toContain('Add a login page');
    expect(text).toContain('1 h 15 min');
    expect(text).toContain('shop#7');
    expect(
      page().querySelector('a[href="/projects/web/issues/WEB-12"]')
    ).not.toBeNull();
    expect(text).toContain('+1');
  });

  it('should request the filters, page and sort of the URL', async () => {
    await open(
      '?search=login&repository=acme/shop&branch=main&status=RUNNING,FAILED' +
        '&role=backend,docs&link=i1&page=2&sort=title,asc'
    );

    expect(read).toHaveBeenCalledWith({
      search: 'login',
      repository: 'acme/shop',
      branch: 'main',
      status: ['RUNNING', 'FAILED'],
      agentRole: ['backend', 'docs'],
      link: 'i1',
      $top: 25,
      $skip: 25,
      $sort: ['title,asc'],
    });
    // the key instead of the ID
    expect(page().querySelector('link-filter')?.textContent).toContain(
      'WEB-12 Login'
    );
  });

  it('should filter by the ID of an issue found by its key', async () => {
    await open();
    const filter = harness.fixture.debugElement.query(By.directive(LinkFilter))
      .componentInstance as LinkFilter;
    filter['expanded'].set(true);
    filter['search'].set('WEB-12');
    await settle();

    expect(issues.read).toHaveBeenCalledWith({ search: 'WEB-12', $top: 10 });
    expect(filter['options']()).toEqual([
      { value: 'i1', label: 'WEB-12 Login' },
    ]);

    filter.value.set('i1');
    await settle();
    expect(read).toHaveBeenLastCalledWith(
      expect.objectContaining({ link: 'i1' })
    );
    expect(TestBed.inject(Router).url).toContain('link=i1');
  });

  it('should offer a pasted GitHub URL without searching issues', async () => {
    await open();
    const filter = harness.fixture.debugElement.query(By.directive(LinkFilter))
      .componentInstance as LinkFilter;
    // through the search of the select: it reports its empty text 200ms after
    // it is rendered, which would replace a text set in the filter
    const url = 'https://github.com/acme/shop/pull/7/files';
    const select = harness.fixture.debugElement
      .query(By.directive(LinkFilter))
      .query(By.directive(Select)).componentInstance as Select<string>;
    select['query'].set(url);
    select['onQueryInput']();
    await vi.waitFor(() => expect(filter['search']()).toBe(url), {
      timeout: QUERY_TIMEOUT,
    });
    filter['expanded'].set(true);
    await settle();

    expect(issues.read).not.toHaveBeenCalled();
    expect(filter['options']()).toEqual([
      { value: 'https://github.com/acme/shop/pull/7', label: 'acme/shop#7' },
    ]);
  });

  it('should tell apart no sessions and no matches', async () => {
    read.mockReturnValue(of(listOf([])));
    await open();
    expect(page().textContent).toContain('No sessions yet');

    await open('?branch=gone');
    expect(page().textContent).toContain('No matching sessions');
  });

  it('should show an error', async () => {
    read.mockReturnValue(throwError(() => new ApiError('Bad link', 400)));
    await open('?link=nonsense');

    expect(page().querySelector('vx-api-error-box')?.textContent).toContain(
      'Bad link'
    );
  });
});
