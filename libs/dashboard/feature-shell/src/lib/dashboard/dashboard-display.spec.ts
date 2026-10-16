import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { QueryClient } from '@eam-js/core/http';
import { provideHttpTesting } from '@eam-js/core/http/testing';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { DashboardDto } from '@eam-js/dashboard/api';
import { DASHBOARDS_KEYS } from '@eam-js/dashboard/data-access';
import { GridHTMLElement } from 'gridstack';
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
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {} } })],
      providers: [
        provideHttpTesting(),
        provideRouter([{ path: 'dashboard', children: routes }]),
      ],
    });

    httpController = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create('/dashboard/d1');

    await respond(`${QUERY_URL}/d1`, DASHBOARD);
    await respond(QUERY_URL, { data: [DASHBOARD], meta: {} });
    await settle();
  });

  afterEach(() => {
    httpController.verify();
  });

  async function respond(url: string, body: object) {
    const request = await vi.waitFor(() =>
      httpController.expectOne(req => req.url === url)
    );
    request.flush(body);
  }

  /** Waits for TanStack Query to process all responses and re-renders. */
  async function settle() {
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => {
      expect(queryClient.isFetching() + queryClient.isMutating()).toBe(0);
    });
    await harness.fixture.whenStable();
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

    const request = await vi.waitFor(() =>
      httpController.expectOne({
        method: 'PUT',
        url: `${COMMAND_URL}/d1/widgets`,
      })
    );
    expect(request.request.body.data).toEqual([
      { id: 'w1', type: 'projects', x: 6, y: 0, w: 6, h: 4, config: {} },
    ]);
    request.flush({});
    await respond(`${QUERY_URL}/d1`, DASHBOARD);
    await settle();
  });

  it('should discard the moved widget', async () => {
    await enterEditMode();
    await moveWidget(6);

    button('Discard')?.click();
    await respond(`${QUERY_URL}/d1`, DASHBOARD);
    await settle();

    expect(button('Save')?.disabled).toBe(true);
  });
});
