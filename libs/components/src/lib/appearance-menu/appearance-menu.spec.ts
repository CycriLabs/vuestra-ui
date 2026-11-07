import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  AppearanceService,
  BUILT_IN_THEMES,
  provideTheme,
  scaleColor,
  THEME_STYLE_ID,
} from '@vuestra/styles';
import { AppearanceMenu } from './appearance-menu';

const ROSE_RED = BUILT_IN_THEMES.find(({ name }) => name === 'rose-red')!;
const AZURE_BLUE = BUILT_IN_THEMES.find(({ name }) => name === 'azure-blue')!;

const nativeFocus = HTMLElement.prototype.focus;

// jsdom lacks the popover API, without which the CDK skips inline overlays.
HTMLElement.prototype.showPopover ??= () => undefined;
HTMLElement.prototype.hidePopover ??= () => undefined;

describe('AppearanceMenu', () => {
  let fixture: ComponentFixture<AppearanceMenu>;
  let appearance: AppearanceService;
  let trigger: HTMLButtonElement;

  beforeEach(async () => {
    localStorage.clear();
    // jsdom has no layout, so mimic browsers ignoring focus on hidden elements.
    vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(function (
      this: HTMLElement,
      options?: FocusOptions
    ) {
      if (!this.closest('.hidden')) {
        nativeFocus.call(this, options);
      }
    });

    TestBed.configureTestingModule({
      providers: [
        provideTheme({ themes: BUILT_IN_THEMES, defaultTheme: 'rose-red' }),
      ],
    });
    appearance = TestBed.inject(AppearanceService);
    fixture = TestBed.createComponent(AppearanceMenu);
    await fixture.whenStable();
    trigger = fixture.nativeElement.querySelector('button');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    document.getElementById(THEME_STYLE_ID)?.remove();
  });

  function item(label: string): HTMLElement {
    const items = Array.from(
      document.querySelectorAll<HTMLElement>('[vxMenuItem]')
    );
    const match = items.find(element => element.textContent?.includes(label));
    if (!match) {
      throw new Error(`No menu item "${label}"`);
    }
    return match;
  }

  async function open() {
    trigger.click();
    await fixture.whenStable();
  }

  it('labels the trigger', () => {
    expect(trigger.getAttribute('aria-label')).toBe('Appearance');
  });

  it('checks the active theme and shows the current options', async () => {
    await open();

    const active = item(ROSE_RED.displayName);
    expect(active.getAttribute('role')).toBe('menuitemradio');
    expect(active.getAttribute('aria-checked')).toBe('true');
    expect(item(AZURE_BLUE.displayName).getAttribute('aria-checked')).toBe(
      'false'
    );
    expect(item('Radius').textContent).toContain('Medium');
    expect(item('Density').textContent).toContain('Default');
    expect(item('Color scheme').textContent).toContain('System');
  });

  it('shows the primary color of each theme', async () => {
    await open();

    const swatch = item(AZURE_BLUE.displayName).querySelector<HTMLElement>(
      '.vx-appearance-swatch'
    );
    expect(swatch?.style.getPropertyValue('--vx-appearance-swatch')).toBe(
      scaleColor(AZURE_BLUE.preset, 'primary', 700)
    );
  });

  it('switches the theme', async () => {
    await open();

    item(AZURE_BLUE.displayName).click();
    await fixture.whenStable();

    expect(appearance.theme()).toBe('azure-blue');
  });

  it('picks the radius in a submenu', async () => {
    await open();

    item('Radius').click();
    await fixture.whenStable();
    item('Large').click();
    await fixture.whenStable();

    expect(appearance.radius()).toBe('lg');
    expect(appearance.state().radius).toBe('lg');
  });

  it('picks the density and color scheme in submenus', async () => {
    await open();
    item('Density').click();
    await fixture.whenStable();
    item('Compact').click();
    await fixture.whenStable();

    await open();
    item('Color scheme').click();
    await fixture.whenStable();
    item('Dark').click();
    await fixture.whenStable();

    expect(appearance.density()).toBe('compact');
    expect(appearance.colorScheme()).toBe('dark');
  });
});
