import { HttpTestingController } from '@angular/common/http/testing';
import { Component, inject, input, output } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import {
  EnvironmentConfig,
  provideEnvironmentConfig,
} from '@vuestra/core/environment-config';
import { DEFAULT_DIALOG_CONFIG_PROVIDER } from '@vuestra/components/dialog';
import { QueryClient } from '@vuestra/core/http';
import {
  expectRequest,
  provideHttpTesting,
  settleFixture,
} from '@vuestra/core/http/testing';
import { TranslocoService, TranslocoTestingModule } from '@vuestra/core/i18n';
import { DashboardDto, WidgetDto } from '@vuestra/dashboard/api';
import { DASHBOARDS_KEYS } from '@vuestra/dashboard/data-access';
import {
  provideWidgets,
  Widget,
  WidgetConfig,
  WidgetDefinition,
  WidgetFrame,
  WidgetSettings,
} from '@vuestra/dashboard/widgets';
import { GridHTMLElement, GridItemHTMLElement } from 'gridstack';
import de from '../../i18n/de.json';
import en from '../../i18n/en.json';
import { routes } from '../routes';
import { WIDGET_HANDLE_CLASS } from './dashboard.store';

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
      type: 'test.greeting',
      x: 0,
      y: 0,
      w: 6,
      h: 4,
      config: { name: 'Ada' },
      creator: 'user',
      createdAt: '2026-01-01T10:00:00',
      updatedAt: '2026-01-01T10:00:00',
    },
  ],
};

const UNKNOWN_WIDGET: WidgetDto = {
  ...DASHBOARD.widgets[0],
  id: 'w2',
  type: 'test.gone',
  x: 6,
  config: {},
};

@Component({
  selector: 'greeting-widget',
  template: 'Hello {{ config()["name"] }}',
})
class GreetingWidget implements Widget {
  readonly config = input<WidgetConfig>({});
}

/** Shows its name and can ask for the settings, like a widget without project. */
@Component({
  selector: 'badge-widget',
  template: `
    Badge {{ config()['name'] ?? 'without name' }}
    @if (!config()['name']) {
      <button (click)="frame.openSettings()">Choose name</button>
    }
  `,
})
class BadgeWidget implements Widget {
  readonly config = input<WidgetConfig>({});
  protected readonly frame = inject(WidgetFrame);
}

@Component({
  selector: 'badge-settings',
  template: `
    Current: {{ config()['name'] ?? 'none' }}
    <button (click)="configChange.emit({ name: 'Grace' })">Grace</button>
  `,
})
class BadgeSettings implements WidgetSettings {
  readonly config = input<WidgetConfig>({});
  readonly configChange = output<WidgetConfig>();
}

describe('DashboardDisplay', () => {
  const load = vi.fn<WidgetDefinition['load']>();
  const definition: WidgetDefinition = {
    type: 'test.greeting',
    title: 'greeting',
    i18n: {
      scope: 'testWidgets',
      load: lang =>
        Promise.resolve({ greeting: lang === 'de' ? 'Begrüßung' : 'Greeting' }),
    },
    icon: 'waving_hand',
    size: { w: 5, h: 3 },
    minSize: { w: 3, h: 2 },
    config: { name: 'new' },
    load,
  };

  const loadSettings = vi.fn<NonNullable<WidgetDefinition['loadSettings']>>();
  const badge: WidgetDefinition = {
    ...definition,
    type: 'test.badge',
    config: {},
    load: () => Promise.resolve(BadgeWidget),
    loadSettings,
  };
  const BADGE: WidgetDto = { ...DASHBOARD.widgets[0], type: badge.type };

  let harness: RouterTestingHarness;
  let httpController: HttpTestingController;

  beforeEach(() => {
    load.mockReset().mockResolvedValue(GreetingWidget);
    loadSettings.mockReset().mockResolvedValue(BadgeSettings);
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { dashboards: en }, de: { dashboards: de } },
          translocoConfig: {
            availableLangs: ['en', 'de'],
            defaultLang: 'en',
            reRenderOnLangChange: true,
          },
          preloadLangs: true,
        }),
      ],
      providers: [
        // the i18n scope of the dashboard routes reads the languages
        provideEnvironmentConfig({
          languages: ['en', 'de'],
          defaultLanguage: 'en',
        } as EnvironmentConfig),
        provideHttpTesting(),
        provideWidgets([definition, badge], [definition]),
        DEFAULT_DIALOG_CONFIG_PROVIDER,
        provideRouter([{ path: 'dashboard', children: routes }]),
      ],
    });

    httpController = TestBed.inject(HttpTestingController);
  });

  async function open(...widgets: WidgetDto[]) {
    const dashboard = { ...DASHBOARD, widgets };
    harness = await RouterTestingHarness.create('/dashboard/d1');
    await respond(`${QUERY_URL}/d1`, dashboard);
    await respond(QUERY_URL, { data: [dashboard], meta: {} });
    await settleGrid();
  }

  /** The grid creates the widgets in a timeout. */
  async function settleGrid() {
    await settleFixture(harness.fixture);
    await new Promise(resolve => setTimeout(resolve));
    await settleFixture(harness.fixture);
  }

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
    ).find(
      button =>
        button.textContent?.trim() === label ||
        button.getAttribute('aria-label') === label
    );
  }

  function items() {
    return Array.from(
      harness.routeNativeElement?.querySelectorAll('gridstack-item') ?? []
    );
  }

  /** Text of the widgets without the ligatures of icons. */
  function texts() {
    return items().map(item => {
      const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
      const parts: string[] = [];
      while (walker.nextNode()) {
        if (!walker.currentNode.parentElement?.closest('vx-icon')) {
          parts.push(walker.currentNode.textContent?.trim() ?? '');
        }
      }
      return parts.filter(Boolean).join(' ');
    });
  }

  async function addWidget() {
    button('Add widget')?.click();
    await harness.fixture.whenStable();
    document.querySelector<HTMLElement>('[vxMenuItem]')?.click();
    await settleGrid();
  }

  /** Saves and returns the sent widgets. */
  async function save() {
    button('Save')?.click();
    const request = await expectRequest({
      method: 'PUT',
      url: `${COMMAND_URL}/d1/widgets`,
    });
    request.flush({});
    await respond(`${QUERY_URL}/d1`, DASHBOARD);
    await settleGrid();
    return request.request.body.data;
  }

  async function enterEditMode() {
    harness.routeNativeElement
      ?.querySelector<HTMLButtonElement>('button#edit-mode')
      ?.click();
    await harness.fixture.whenStable();
  }

  /** Changes an item the way a drag does, through the gridstack API. */
  async function place(
    index: number,
    change: { x?: number; w?: number; h?: number }
  ) {
    const grid =
      harness.routeNativeElement?.querySelector<GridHTMLElement>('gridstack');
    grid?.gridstack?.update(items()[index] as HTMLElement, change);
    await harness.fixture.whenStable();
  }

  describe('widgets', () => {
    it('should show a widget with its title and config', async () => {
      await open(DASHBOARD.widgets[0]);

      expect(texts()).toEqual(['Greeting Hello Ada']);
    });

    it('should translate the title when the language changes', async () => {
      await open(DASHBOARD.widgets[0]);

      TestBed.inject(TranslocoService).setActiveLang('de');
      await settleGrid();

      expect(texts()).toEqual(['Begrüßung Hello Ada']);
    });

    it('should show a placeholder for an unknown type', async () => {
      await open(DASHBOARD.widgets[0], UNKNOWN_WIDGET);

      expect(texts()).toEqual([
        'Greeting Hello Ada',
        'Unknown widget This widget is not available. Type: test.gone',
      ]);
      expect(load).toHaveBeenCalledTimes(1);
    });

    it('should not load a component no widget needs', async () => {
      await open(UNKNOWN_WIDGET);

      expect(load).not.toHaveBeenCalled();
    });

    it('should offer to load a failed component again', async () => {
      load.mockRejectedValueOnce(new Error('chunk not found'));
      await open(DASHBOARD.widgets[0], UNKNOWN_WIDGET);

      expect(texts()[0]).toBe(
        'Greeting This widget could not be loaded. Try again'
      );
      expect(texts()[1]).toContain('Unknown widget');

      button('Try again')?.click();
      await settleGrid();

      expect(texts()[0]).toBe('Greeting Hello Ada');
    });

    it('should keep the grid elements out of the cached dashboard', async () => {
      await open(DASHBOARD.widgets[0]);

      const cached = TestBed.inject(QueryClient).getQueryData<DashboardDto>(
        DASHBOARDS_KEYS.dashboard('d1')
      );

      expect(() => structuredClone(cached)).not.toThrow();
      expect(cached?.widgets[0]).not.toHaveProperty('el');
      expect(cached?.widgets[0]).not.toHaveProperty('grid');
    });
  });

  describe('edit mode', () => {
    it('should only allow changes in edit mode', async () => {
      await open(DASHBOARD.widgets[0]);
      const grid =
        harness.routeNativeElement?.querySelector<GridHTMLElement>('gridstack');

      expect(button('Remove widget')).toBeUndefined();
      expect(button('Add widget')).toBeUndefined();
      expect(grid?.gridstack?.opts.staticGrid).toBe(true);

      await enterEditMode();

      expect(button('Remove widget')).toBeDefined();
      expect(grid?.gridstack?.opts.staticGrid).toBeFalsy();
      expect(button('Save')?.disabled).toBe(true);
      expect(button('Discard')?.disabled).toBe(true);
    });

    it('should save a moved widget with its unchanged type and config', async () => {
      await open(DASHBOARD.widgets[0]);
      await enterEditMode();
      await place(0, { x: 6 });

      expect(await save()).toEqual([
        {
          id: 'w1',
          type: 'test.greeting',
          x: 6,
          y: 0,
          w: 6,
          h: 4,
          config: { name: 'Ada' },
        },
      ]);
    });

    it('should allow to move and resize loaded and added widgets', async () => {
      await open(DASHBOARD.widgets[0]);
      await enterEditMode();
      await addWidget();
      await save();
      await addWidget();

      expect(items()).toHaveLength(2);
      for (const item of items() as GridItemHTMLElement[]) {
        const handles = item.ddElement?.ddDraggable?.dragEls ?? [];
        expect(handles.map(handle => handle.classList[0])).toEqual([
          WIDGET_HANDLE_CLASS,
        ]);
        expect(item.querySelector('.ui-resizable-se')).not.toBeNull();
      }
    });

    it('should keep the minimum size', async () => {
      await open(DASHBOARD.widgets[0]);
      await enterEditMode();
      await place(0, { w: 1, h: 1 });

      expect(await save()).toMatchObject([{ w: 3, h: 2 }]);
    });

    it('should add a widget at a free place, move and save it', async () => {
      await open(DASHBOARD.widgets[0]);
      await enterEditMode();
      await addWidget();

      expect(texts()).toEqual(['Greeting Hello Ada', 'Greeting Hello new']);

      await place(1, { x: 7, h: 5 });
      const saved = await save();

      expect(saved).toHaveLength(2);
      // without an ID, so that the backend creates it
      expect(saved[1]).toEqual({
        type: 'test.greeting',
        x: 7,
        y: 0,
        w: 5,
        h: 5,
        config: { name: 'new' },
      });
      // the definition must not be shared with the draft
      expect(saved[1].config).not.toBe(definition.config);
    });

    it('should not save twice while the saved dashboard is loading', async () => {
      await open(DASHBOARD.widgets[0]);
      await enterEditMode();
      await addWidget();
      button('Save')?.click();
      (
        await expectRequest({ method: 'PUT', url: `${COMMAND_URL}/d1/widgets` })
      ).flush({});
      const reload = await expectRequest(req => req.url === `${QUERY_URL}/d1`);
      harness.fixture.detectChanges();

      expect(button('Save')?.disabled).toBe(true);

      reload.flush(DASHBOARD);
      await settleGrid();
    });

    it('should remove a widget of an unknown type', async () => {
      await open(DASHBOARD.widgets[0], UNKNOWN_WIDGET);
      await enterEditMode();
      items()[1]
        .querySelector<HTMLButtonElement>('[aria-label="Remove widget"]')
        ?.click();
      await settleGrid();

      expect(items()).toHaveLength(1);
      expect(await save()).toMatchObject([{ id: 'w1' }]);
    });

    it('should bring a removed widget back when discarding', async () => {
      await open(DASHBOARD.widgets[0]);
      await enterEditMode();
      button('Remove widget')?.click();
      await settleGrid();
      expect(items()).toHaveLength(0);

      button('Discard')?.click();
      await respond(`${QUERY_URL}/d1`, DASHBOARD);
      await settleGrid();

      expect(texts()).toEqual(['Greeting Hello Ada']);
      expect(button('Save')?.disabled).toBe(true);
    });
  });

  describe('settings', () => {
    const dialog = () =>
      document.querySelector<HTMLElement>('widget-settings-dialog');

    function dialogButton(label: string) {
      return Array.from(dialog()?.querySelectorAll('button') ?? []).find(
        button => button.textContent?.trim() === label
      );
    }

    async function click(target?: HTMLElement) {
      target?.focus();
      target?.click();
      await settleGrid();
    }

    /** Opens the settings with the given button and chooses a name. */
    async function choose(opener: string, confirm = 'Apply') {
      await click(button(opener));
      await click(dialogButton('Grace'));
      await click(dialogButton(confirm));
    }

    it('should have the button only in edit mode and with settings', async () => {
      await open(BADGE, { ...DASHBOARD.widgets[0], id: 'w2', x: 6 });
      expect(button('Settings')).toBeUndefined();

      await enterEditMode();

      const buttons = items().map(
        item => item.querySelectorAll('[aria-label="Settings"]').length
      );
      expect(buttons).toEqual([1, 0]);
      expect(loadSettings).not.toHaveBeenCalled();
    });

    it('should show new settings at once and save them', async () => {
      await open(BADGE);
      await enterEditMode();
      await click(button('Settings'));

      expect(dialog()?.textContent).toContain('Current: Ada');
      expect(dialogButton('Apply')?.disabled).toBe(true);

      await click(dialogButton('Grace'));
      expect(texts()).toEqual(['Greeting Badge Ada']);
      await click(dialogButton('Apply'));

      expect(dialog()).toBeNull();
      expect(texts()).toEqual(['Greeting Badge Grace']);
      expect(document.activeElement).toBe(button('Settings'));
      expect(await save()).toMatchObject([
        { id: 'w1', x: 0, config: { name: 'Grace' } },
      ]);
    });

    it('should keep new settings and a new place', async () => {
      await open(BADGE);
      await enterEditMode();
      await choose('Settings');
      await place(0, { x: 6, w: 5 });

      expect(texts()).toEqual(['Greeting Badge Grace']);
      expect(await save()).toMatchObject([
        { id: 'w1', x: 6, w: 5, config: { name: 'Grace' } },
      ]);
    });

    it('should change nothing when cancelled', async () => {
      await open(BADGE);
      await enterEditMode();
      await choose('Settings', 'Cancel');

      expect(dialog()).toBeNull();
      expect(texts()).toEqual(['Greeting Badge Ada']);
      expect(button('Save')?.disabled).toBe(true);
      expect(document.activeElement).toBe(button('Settings'));
    });

    it('should bring back the previous settings when discarding', async () => {
      await open(BADGE);
      await enterEditMode();
      await choose('Settings');

      button('Discard')?.click();
      await respond(`${QUERY_URL}/d1`, { ...DASHBOARD, widgets: [BADGE] });
      await settleGrid();

      expect(texts()).toEqual(['Greeting Badge Ada']);
      expect(button('Save')?.disabled).toBe(true);
    });

    it('should turn on the edit mode when a widget opens its settings', async () => {
      // the backend leaves out an empty config
      await open({ ...BADGE, config: undefined });
      expect(texts()).toEqual(['Greeting Badge without name Choose name']);

      await choose('Choose name');

      expect(texts()).toEqual(['Greeting Badge Grace']);
      expect(button('Save')?.disabled).toBe(false);
      // the button that opened the dialog is gone
      expect(document.activeElement).toBe(button('Settings'));
    });

    it('should offer to load failed settings again', async () => {
      loadSettings.mockRejectedValueOnce(new Error('chunk not found'));
      await open(BADGE);
      await enterEditMode();
      await click(button('Settings'));
      expect(dialog()?.textContent).toContain(
        'The settings could not be loaded.'
      );

      await click(dialogButton('Try again'));
      expect(dialog()?.textContent).toContain('Current: Ada');
      await click(dialogButton('Cancel'));
    });
  });

  it('should create a dashboard with the default widgets', async () => {
    harness = await RouterTestingHarness.create('/dashboard');
    await respond(QUERY_URL, { data: [], meta: {} });
    await settleFixture(harness.fixture);
    button('Create')?.click();

    const request = await expectRequest({ method: 'POST', url: COMMAND_URL });

    expect(request.request.body.data.widgets).toEqual([
      {
        type: 'test.greeting',
        x: 0,
        y: 0,
        w: 5,
        h: 3,
        config: { name: 'new' },
      },
    ]);
    request.flush({});
    await respond(QUERY_URL, { data: [], meta: {} });
    await settleFixture(harness.fixture);
  });
});
