import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import {
  EnvironmentConfig,
  provideEnvironmentConfig,
} from '@vuestra/core/environment-config';
import {
  expectRequest,
  provideHttpTesting,
  settleFixture,
} from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { WidgetConfig, WidgetFrame } from '@vuestra/dashboard/widgets';
import { lastCreatedIssuesWidget } from './definition';

const PROJECTS_URL = 'https://api.cycrilabs.com/api/business/query/projects';

function issue(businessId: string, slug = 'rocket') {
  return {
    id: `id-${businessId}`,
    businessId,
    title: `Title of ${businessId}`,
    type: 'FEATURE',
    priority: 'HIGH',
    workflowState: { id: 's1', name: 'Doing', category: 'IN_PROGRESS' },
    project: { slug, title: slug },
    created: '2026-03-04T10:00:00Z',
  };
}

describe('LastCreatedIssues', () => {
  const openSettings = vi.fn();
  let fixture: ComponentFixture<unknown>;
  let httpController: HttpTestingController;

  // loaded on demand, which takes longer than a test waits on a busy machine
  beforeAll(
    () =>
      Promise.all([
        lastCreatedIssuesWidget.load(),
        lastCreatedIssuesWidget.i18n.load('en'),
      ]),
    60_000
  );

  beforeEach(() => {
    openSettings.mockReset();
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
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
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        provideRouter([]),
        { provide: WidgetFrame, useValue: { openSettings } },
      ],
    });
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpController.verify());

  const element = () => fixture.nativeElement as HTMLElement;
  const text = () => element().textContent?.replace(/\s+/g, ' ').trim();
  const links = () =>
    Array.from(element().querySelectorAll('a')).map(a =>
      a.getAttribute('href')
    );

  async function open(config: WidgetConfig) {
    fixture = TestBed.createComponent(await lastCreatedIssuesWidget.load());
    fixture.componentRef.setInput('config', config);
    fixture.detectChanges();
    // nothing is rendered until the translations are there
    await vi.waitFor(() =>
      expect(element().childElementCount).toBeGreaterThan(0)
    );
  }

  async function respondProject(slug = 'rocket', title = 'Rocket Garden') {
    (await expectRequest(req => req.url === `${PROJECTS_URL}/${slug}`)).flush({
      id: `id-${slug}`,
      slug,
      title,
    });
  }

  async function respondIssues(data: object[], slug = 'rocket') {
    const request = await expectRequest(
      req => req.url === `${PROJECTS_URL}/${slug}/issues`
    );
    request.flush({ data, meta: { totalCount: data.length } });
    await settleFixture(fixture);
    return request.request.params;
  }

  async function fail(path: string, status: number) {
    (await expectRequest(req => req.url === `${PROJECTS_URL}/${path}`)).flush(
      null,
      { status, statusText: 'Error' }
    );
  }

  function click(label: string) {
    Array.from(element().querySelectorAll('button'))
      .find(button => button.textContent?.trim() === label)
      ?.click();
  }

  it('should show the issues of the project with links', async () => {
    await open({ projectSlug: 'rocket' });
    await respondProject();
    const params = decodeURIComponent(
      (await respondIssues([issue('ROC-2'), issue('ROC-1')])).toString()
    );

    expect(params).toContain('top=10');
    expect(params).toContain('created,desc');
    expect(text()).toContain('Rocket Garden');
    expect(text()).toContain('Title of ROC-2');
    expect(text()).toContain('Doing');
    expect(text()).toContain('3/4/26');
    expect(links()).toEqual([
      '/projects/rocket',
      '/projects/rocket/issues/ROC-2',
      '/projects/rocket/issues/ROC-2',
      '/projects/rocket/issues/ROC-1',
      '/projects/rocket/issues/ROC-1',
    ]);
  });

  it('should show another project when the settings change', async () => {
    await open({ projectSlug: 'rocket' });
    await respondProject();
    await respondIssues([issue('ROC-1')]);

    fixture.componentRef.setInput('config', { projectSlug: 'garden' });
    fixture.detectChanges();
    await respondProject('garden', 'Kitchen Garden');
    await respondIssues([issue('GAR-1', 'garden')], 'garden');

    expect(text()).toContain('Kitchen Garden');
    expect(text()).not.toContain('ROC-1');
  });

  it.each([{}, { projectSlug: 7 }, { projectSlug: ' ' }, { project: 'x' }])(
    'should ask for a project with the settings %j',
    async config => {
      await open(config);
      await settleFixture(fixture);

      expect(text()).toBe('No project chosen Choose project');
      click('Choose project');
      expect(openSettings).toHaveBeenCalledOnce();
    }
  );

  it('should say if the project is not available, without leaving', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');
    await open({ projectSlug: 'gone' });
    await fail('gone', 404);
    await fail('gone/issues', 404);
    await settleFixture(fixture);

    expect(text()).toBe('This project is not available Choose project');
    click('Choose project');
    expect(openSettings).toHaveBeenCalledOnce();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('should show a skeleton, then an empty state with the project', async () => {
    await open({ projectSlug: 'rocket' });
    await vi.waitFor(() =>
      expect(element().querySelector('vx-skeleton')).not.toBeNull()
    );
    await respondProject();
    await respondIssues([]);

    expect(element().querySelector('vx-skeleton')).toBeNull();
    expect(text()).toBe('Rocket Garden This project has no issues yet.');
  });

  it('should load the issues again after an error', async () => {
    await open({ projectSlug: 'rocket' });
    await respondProject();
    await fail('rocket/issues', 500);
    await settleFixture(fixture);
    expect(element().querySelector('vx-api-error-box')).not.toBeNull();

    click('Try again');
    await respondIssues([issue('ROC-1')]);

    expect(text()).toContain('Title of ROC-1');
  });
});
