import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  EnvironmentConfig,
  provideEnvironmentConfig,
} from '@vuestra/core/environment-config';
import {
  expectRequest,
  provideHttpTesting,
  QUERY_TIMEOUT,
  settleFixture,
} from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { assignedIssuesWidget } from './definition';

const ME_URL = 'https://api.cycrilabs.com/api/business/query/profile/me';
const ISSUES_URL =
  'https://api.cycrilabs.com/api/business/query/projects/issues';

function issue(businessId: string, slug: string) {
  return {
    id: `id-${businessId}`,
    businessId,
    title: `Title of ${businessId}`,
    type: 'FEATURE',
    priority: 'HIGH',
    workflowState: { id: 's1', name: 'Doing', category: 'IN_PROGRESS' },
    project: { slug, title: slug },
  };
}

describe('AssignedIssues', () => {
  let fixture: ComponentFixture<unknown>;
  let httpController: HttpTestingController;

  // the first import takes long on a busy machine, it is not part of a test
  beforeAll(
    () =>
      Promise.all([
        assignedIssuesWidget.load(),
        assignedIssuesWidget.i18n.load('en'),
      ]),
    60_000
  );

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { issuePriority: { high: 'High' } } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideEnvironmentConfig({
          languages: ['en'],
          defaultLanguage: 'en',
        } as EnvironmentConfig),
        provideHttpTesting(),
        provideRouter([]),
      ],
    });
    httpController = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(await assignedIssuesWidget.load());
    fixture.detectChanges();
    // Nothing is rendered until the translations are there. Vitest fetches them
    // again for every test, which takes longer while it compiles other specs.
    await vi.waitFor(
      () => expect(element().childElementCount).toBeGreaterThan(0),
      { timeout: QUERY_TIMEOUT }
    );
  });

  afterEach(() => httpController.verify());

  const element = () => fixture.nativeElement as HTMLElement;
  const text = () => element().textContent?.replace(/\s+/g, ' ').trim();
  const links = () =>
    Array.from(element().querySelectorAll('a')).map(a =>
      a.getAttribute('href')
    );

  async function respondPerson() {
    (await expectRequest(req => req.url === ME_URL)).flush({ id: 'p1' });
  }

  async function respondIssues(data: object[], totalCount = data.length) {
    const request = await expectRequest(req => req.url === ISSUES_URL);
    request.flush({ data, meta: { totalCount } });
    await settleFixture(fixture);
    return request.request.params;
  }

  function retry() {
    Array.from(element().querySelectorAll('button'))
      .find(button => button.textContent?.trim() === 'Try again')
      ?.click();
  }

  it('should ask for the open issues of the person', async () => {
    await respondPerson();
    const params = await respondIssues([]);

    expect(params.toString()).toContain('assignee=p1');
    expect(params.toString()).toMatch(/category=TODO.*IN_PROGRESS/);
    expect(params.toString()).toContain('updated');
    expect(params.toString()).toContain('top=20');
  });

  it('should show the issues of several projects with links', async () => {
    await respondPerson();
    await respondIssues([issue('ROC-1', 'rocket'), issue('GAR-2', 'garden')]);

    expect(text()).toContain('Title of ROC-1');
    expect(text()).toContain('Doing');
    expect(text()).toContain('High');
    expect(text()).toContain('2 open issues');
    expect(links()).toEqual([
      '/projects/rocket/issues/ROC-1',
      '/projects/rocket/issues/ROC-1',
      '/projects/garden/issues/GAR-2',
      '/projects/garden/issues/GAR-2',
      '/projects/issues?assignee=p1',
    ]);
  });

  it('should show the total number if there are more issues', async () => {
    await respondPerson();
    await respondIssues([issue('ROC-1', 'rocket')], 34);

    expect(text()).toContain('1 of 34 open issues');
  });

  it('should show a skeleton while loading', async () => {
    await vi.waitFor(() =>
      expect(element().querySelector('vx-skeleton')).not.toBeNull()
    );
    await respondPerson();
    await respondIssues([]);

    expect(element().querySelector('vx-skeleton')).toBeNull();
  });

  it('should show an empty state with the link to all issues', async () => {
    await respondPerson();
    await respondIssues([]);

    expect(text()).toContain('No open issues are assigned to you.');
    expect(links()).toEqual(['/projects/issues?assignee=p1']);
  });

  it('should say if no person belongs to the login', async () => {
    (await expectRequest(req => req.url === ME_URL)).flush(null, {
      status: 404,
      statusText: 'Not Found',
    });
    await settleFixture(fixture);

    expect(text()).toBe(
      'No person belongs to your login, so no issues can be assigned to you.'
    );
  });

  it('should load the issues again after an error', async () => {
    await respondPerson();
    (await expectRequest(req => req.url === ISSUES_URL)).flush(null, {
      status: 500,
      statusText: 'Server Error',
    });
    await settleFixture(fixture);
    expect(element().querySelector('vx-api-error-box')).not.toBeNull();

    retry();
    await respondIssues([issue('ROC-1', 'rocket')]);

    expect(text()).toContain('1 open issue');
  });

  it('should load the person again after an error', async () => {
    (await expectRequest(req => req.url === ME_URL)).flush(null, {
      status: 500,
      statusText: 'Server Error',
    });
    await settleFixture(fixture);

    retry();
    await respondPerson();
    await respondIssues([]);

    expect(text()).toContain('No open issues');
  });
});
