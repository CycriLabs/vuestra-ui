import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { Select } from '@vuestra/components/select';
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
import { WidgetConfig } from '@vuestra/dashboard/widgets';
import { PROJECTS_WIDGETS_I18N } from '../i18n';
import { LastCreatedIssuesSettings } from './last-created-issues-settings';

const PROJECTS_URL = 'https://api.cycrilabs.com/api/business/query/projects';

// jsdom does not implement it, and the select scrolls to its active option
Element.prototype.scrollIntoView ??= () => undefined;

const project = (slug: string) => ({
  id: `id-${slug}`,
  slug,
  title: `Title of ${slug}`,
});

describe('LastCreatedIssuesSettings', () => {
  let fixture: ComponentFixture<LastCreatedIssuesSettings>;
  let httpController: HttpTestingController;
  let changes: WidgetConfig[];

  // loaded on demand, which takes longer than a test waits on a busy machine
  beforeAll(() => PROJECTS_WIDGETS_I18N.load('en'), 60_000);

  beforeEach(() => {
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
        provideRouter([]),
      ],
    });
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpController.verify());

  const select = () =>
    fixture.debugElement.query(By.directive(Select))
      .componentInstance as Select<unknown>;
  const combobox = () =>
    (fixture.nativeElement as HTMLElement).querySelector('[role="combobox"]');

  async function open(config: WidgetConfig) {
    changes = [];
    fixture = TestBed.createComponent(LastCreatedIssuesSettings);
    fixture.componentRef.setInput('config', config);
    fixture.componentInstance.configChange.subscribe(config =>
      changes.push(config)
    );
    fixture.detectChanges();
    // nothing is rendered until the translations are there
    await vi.waitFor(() => expect(combobox()).not.toBeNull());
  }

  async function respondProjects(slugs: string[], totalCount = slugs.length) {
    const request = await expectRequest(req => req.url === PROJECTS_URL);
    request.flush({ data: slugs.map(project), meta: { totalCount } });
    await settleFixture(fixture);
    return decodeURIComponent(request.request.params.toString());
  }

  it('should report the chosen project', async () => {
    await open({});
    await respondProjects(['garden', 'rocket']);
    expect(combobox()?.textContent).toContain('Choose project');

    select().value.set(project('rocket'));

    expect(changes).toEqual([{ projectSlug: 'rocket' }]);
  });

  it('should show the current project', async () => {
    await open({ projectSlug: 'zebra' });
    (await expectRequest(`${PROJECTS_URL}/zebra`)).flush(project('zebra'));
    await respondProjects(['garden']);

    expect(combobox()?.textContent).toContain('Title of zebra');
    expect(changes).toEqual([]);
  });

  it('should be empty if the current project is not available', async () => {
    await open({ projectSlug: 'gone' });
    (await expectRequest(`${PROJECTS_URL}/gone`)).flush(null, {
      status: 404,
      statusText: 'Not Found',
    });
    await respondProjects(['garden']);

    expect(combobox()?.textContent).toContain('Choose project');
  });

  it('should search by title and load more while scrolling', async () => {
    await open({});
    expect(await respondProjects(['garden'], 30)).toContain('top=20');

    select().scrollToEnd.emit({ itemSize: 20, searchValue: '' });
    fixture.detectChanges();
    expect(await respondProjects(['garden'], 30)).toContain('top=40');

    select().expanded.set(true);
    await settleFixture(fixture);
    const input = document.querySelector<HTMLInputElement>(
      'input[aria-label="Search"]'
    );
    if (input) {
      input.value = 'zebra';
      input.dispatchEvent(new Event('input'));
    }
    const params = await respondProjects(['zebra']);

    expect(params).toContain('title=zebra');
    expect(params).toContain('top=20');
  });

  it('should offer to load the projects again after an error', async () => {
    await open({});
    (await expectRequest(req => req.url === PROJECTS_URL)).flush(null, {
      status: 500,
      statusText: 'Server Error',
    });
    await settleFixture(fixture);

    Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button')
    )
      .find(button => button.textContent?.trim() === 'Try again')
      ?.click();
    await respondProjects(['garden']);

    expect(select().items()).toHaveLength(1);
  });
});
