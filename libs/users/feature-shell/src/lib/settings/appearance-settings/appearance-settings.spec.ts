import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SettingsFacade } from '@vuestra/core/common';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import {
  AppearanceService,
  BUILT_IN_THEMES,
  provideTheme,
  scaleColor,
  THEME_STYLE_ID,
} from '@vuestra/styles';
import en from '../../../i18n/en.json';
import { AppearanceSettings } from './appearance-settings';

function builtInTheme(name: string) {
  const theme = BUILT_IN_THEMES.find(candidate => candidate.name === name);
  if (!theme) {
    throw new Error(`No built-in theme "${name}"`);
  }
  return theme;
}

const ROSE_RED = builtInTheme('rose-red');

describe('AppearanceSettings', () => {
  let fixture: ComponentFixture<AppearanceSettings>;
  let element: HTMLElement;
  let appearance: AppearanceService;

  const options = (group: string) =>
    Array.from(
      element.querySelectorAll<HTMLElement>(
        `[data-test="${group}"] vx-select-button-option`
      )
    );
  const option = (group: string, label: string) => {
    const match = options(group).find(
      candidate => candidate.textContent?.trim() === label
    );
    if (!match) {
      throw new Error(`No ${group} option "${label}"`);
    }
    return match;
  };
  const checked = (group: string) =>
    options(group)
      .filter(candidate => candidate.getAttribute('aria-checked') === 'true')
      .map(candidate => candidate.textContent?.trim());

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { settings: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideTheme({ themes: BUILT_IN_THEMES, defaultTheme: 'rose-red' }),
        {
          provide: SettingsFacade,
          useValue: { rtl: signal(false), toggleRtl: vi.fn() },
        },
      ],
    }).compileComponents();
    appearance = TestBed.inject(AppearanceService);
    appearance.setTheme('rose-red');
    fixture = TestBed.createComponent(AppearanceSettings);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.clear();
    document.getElementById(THEME_STYLE_ID)?.remove();
  });

  it('shows the swatch of the chosen theme', () => {
    const swatch = element.querySelector<HTMLElement>(
      '[data-test="theme-swatch"]'
    );

    expect(swatch?.style.getPropertyValue('--theme-swatch')).toBe(
      scaleColor(ROSE_RED.preset, 'primary', 700)
    );
    expect(swatch?.parentElement?.textContent).toContain(ROSE_RED.displayName);
  });

  it('offers the radius and density presets', () => {
    expect(options('radius').map(o => o.textContent?.trim())).toEqual([
      'None',
      'Small',
      'Medium',
      'Large',
      'Full',
    ]);
    expect(options('density').map(o => o.textContent?.trim())).toEqual([
      'Compact',
      'Default',
      'Comfortable',
    ]);
  });

  it('checks the radius and density of the appearance', async () => {
    appearance.setRadius('full');
    appearance.setDensity('comfortable');
    await fixture.whenStable();

    expect(checked('radius')).toEqual(['Full']);
    expect(checked('density')).toEqual(['Comfortable']);
  });

  it('changes the radius and density on click', async () => {
    option('radius', 'None').click();
    option('density', 'Compact').click();
    await fixture.whenStable();

    expect(appearance.radius()).toBe('none');
    expect(appearance.density()).toBe('compact');
    expect(checked('radius')).toEqual(['None']);
    expect(checked('density')).toEqual(['Compact']);
  });
});
