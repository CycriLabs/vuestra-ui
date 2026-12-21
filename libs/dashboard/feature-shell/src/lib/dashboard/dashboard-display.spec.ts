import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import {
  EnvironmentConfig,
  provideEnvironmentConfig,
} from '@vuestra/core/environment-config';
import { QueryClient } from '@vuestra/core/http';
import {
  expectRequest,
  provideHttpTesting,
  settleFixture,
} from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { DashboardDto } from '@vuestra/dashboard/api';
import { DASHBOARDS_KEYS } from '@vuestra/dashboard/data-access';
import { GridHTMLElement } from 'gridstack';
import en from '../../i18n/en.json';
import { routes } from '../routes';

const COMMAND_URL =
  'https://api.cycrilabs.com/api/business/command/user-dashboards';
const QUERY_URL =
  'https://api.cycrilabs.com/api/business/query/user-dashboards';

const DASHBOARD: DashboardDto = {
  id: 'd1',
  name: 'My Dashboard',
  description: '',
  creator: 'user',
  createdAt: '2026-01-01T10:00:00',
  updatedAt: '2026-01-01T10:00:00',
  widgets: [
    {
      id: 'w1',
      type: 'projects',
      x: 0,
      y: 0,
      w: 6,
      h: 4,
      config: {},
      creator: 'user',
      createdAt: '2026-01-01T10:00:00',
      updatedAt: '2026-01-01T10:00:00',
    },
  ],
};

describe('DashboardDisplay', () => {
  let harness: RouterTestingHarness;
  let httpController: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { dashboards: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        // the i18n scope of the dashboard routes reads the languages
        provideEnvironmentConfig({
          languages: ['en'],
          defaultLanguage: 'en',
        } as EnvironmentConfig),
        provideHttpTesting(),
        provideRouter([{ path: 'dashboard', children: routes }]),
      ],
    });

    httpController = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create('/dashboard/d1');

    await respond(`${QUERY_URL}/d1`, DASHBOARD);
    await respond(QUERY_URL, { data: [DASHBOARD], meta: {} });
    await settleFixture(harness.fixture);
  });

  afterEach(() => {
    httpController.verify();
  });

  async function respond(url: string, body: object) {
    const request = await expectRequest(req => req.url === url);
    request.flush(body);
  }

  function button(label: string) {
    return Array.from(
      harness.routeNativeElement?.querySelectorAll('button') ?? []
    ).find(button => button.textContent?.trim() === label);
  }

  async function enterEditMode() {
    harness.routeNativeElement
      ?.querySelector<HTMLButtonElement>('button#edit-mode')
      ?.click();
    await harness.fixture.whenStable();
  }

  /** Moves the widget the way a drag does, through the gridstack API. */
  async function moveWidget(x: number) {
    const gridElement =
      harness.routeNativeElement?.querySelector<GridHTMLElement>('gridstack');
    const item = gridElement?.querySelector<HTMLElement>('gridstack-item');
    if (item) {
      gridElement?.gridstack?.update(item, { x });
    }
    await harness.fixture.whenStable();
  }

  it('should render the widgets of the dashboard', () => {
    expect(
      harness.routeNativeElement?.querySelectorAll('gridstack-item')
    ).toHaveLength(1);
  });

  it('should keep the grid elements out of the cached dashboard', () => {
    const cached = TestBed.inject(QueryClient).getQueryData<DashboardDto>(
      DASHBOARDS_KEYS.dashboard('d1')
    );

    expect(() => structuredClone(cached)).not.toThrow();
    expect(cached?.widgets[0]).not.toHaveProperty('el');
    expect(cached?.widgets[0]).not.toHaveProperty('grid');
  });

  it('should switch to edit mode', async () => {
    await enterEditMode();

    expect(button('Save')?.disabled).toBe(true);
    expect(button('Discard')?.disabled).toBe(true);
  });

  it('should save the moved widget', async () => {
    await enterEditMode();
    await moveWidget(6);

    expect(button('Save')?.disabled).toBe(false);
    button('Save')?.click();

    const request = await expectRequest({
      method: 'PUT',
      url: `${COMMAND_URL}/d1/widgets`,
    });
    expect(request.request.body.data).toEqual([
      { id: 'w1', type: 'projects', x: 6, y: 0, w: 6, h: 4, config: {} },
    ]);
    request.flush({});
    await respond(`${QUERY_URL}/d1`, DASHBOARD);
    await settleFixture(harness.fixture);
  });

  it('should discard the moved widget', async () => {
    await enterEditMode();
    await moveWidget(6);

    button('Discard')?.click();
    await respond(`${QUERY_URL}/d1`, DASHBOARD);
    await settleFixture(harness.fixture);

    expect(button('Save')?.disabled).toBe(true);
  });
});
