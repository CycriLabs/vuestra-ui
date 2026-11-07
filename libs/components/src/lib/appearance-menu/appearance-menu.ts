import { Component, computed, inject, input } from '@angular/core';
import {
  AppearanceService,
  ColorSchemePreference,
  DensityPreset,
  RadiusPreset,
  scaleColor,
} from '@vuestra/styles';
import { Button } from '../button';
import { Icon } from '../icon';
import { MenuImports } from '../menu';

interface AppearanceOption {
  readonly label: string;
  readonly checked: boolean;
  readonly select: () => void;
}

interface ThemeOption extends AppearanceOption {
  readonly swatch: string;
}

interface RadiusOption extends AppearanceOption {
  readonly radius: string;
}

const COLOR_SCHEMES: { value: ColorSchemePreference; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'auto', label: 'System' },
];

const RADII: { value: RadiusPreset; label: string; preview: string }[] = [
  { value: 'none', label: 'None', preview: '0' },
  { value: 'sm', label: 'Small', preview: '2px' },
  { value: 'md', label: 'Medium', preview: '4px' },
  { value: 'lg', label: 'Large', preview: '6px' },
  { value: 'full', label: 'Full', preview: '9999px' },
];

const DENSITIES: { value: DensityPreset; label: string }[] = [
  { value: 'compact', label: 'Compact' },
  { value: 'default', label: 'Default' },
  { value: 'comfortable', label: 'Comfortable' },
];

/**
 * A button opening a menu to switch the theme, color scheme, radius and
 * density of the `AppearanceService`, which persists the choice.
 *
 * @example
 * <vx-appearance-menu />
 */
@Component({
  selector: 'vx-appearance-menu',
  imports: [Button, Icon, MenuImports],
  template: `
    <button
      size="icon-s"
      variant="outline"
      vx-button
      [attr.aria-label]="label()"
      [vxMenuTrigger]="menu"
    >
      <vx-icon size="s">palette</vx-icon>
    </button>

    <vx-menu #menu="ngMenu" class="min-w-60" (itemSelected)="select($event)">
      <vx-menu-label>Theme</vx-menu-label>
      @for (option of themes(); track option.label) {
        <div
          role="menuitemradio"
          vxMenuItem
          [attr.aria-checked]="option.checked"
          [value]="option"
        >
          <span
            aria-hidden="true"
            class="vx-appearance-swatch"
            [style.--vx-appearance-swatch]="option.swatch"
          ></span>
          <span class="grow">{{ option.label }}</span>
          <vx-icon
            aria-hidden="true"
            size="s"
            [class.invisible]="!option.checked"
          >
            check
          </vx-icon>
        </div>
      }

      <vx-menu-separator />
      <vx-menu-label>Options</vx-menu-label>
      <div value="color-scheme" vxMenuItem [submenu]="colorSchemeMenu">
        <vx-icon aria-hidden="true" size="s">contrast</vx-icon>
        <span class="grow">Color scheme</span>
        <span class="text-muted-foreground text-xs">
          {{ colorSchemeLabel() }}
        </span>
      </div>
      <div value="radius" vxMenuItem [submenu]="radiusMenu">
        <vx-icon aria-hidden="true" size="s">rounded_corner</vx-icon>
        <span class="grow">Radius</span>
        <span class="text-muted-foreground text-xs">{{ radiusLabel() }}</span>
      </div>
      <div value="density" vxMenuItem [submenu]="densityMenu">
        <vx-icon aria-hidden="true" size="s">density_medium</vx-icon>
        <span class="grow">Density</span>
        <span class="text-muted-foreground text-xs">
          {{ densityLabel() }}
        </span>
      </div>
    </vx-menu>

    <vx-menu #colorSchemeMenu="ngMenu" class="min-w-40">
      @for (option of colorSchemes(); track option.label) {
        <div
          role="menuitemradio"
          vxMenuItem
          [attr.aria-checked]="option.checked"
          [value]="option"
        >
          <span class="grow">{{ option.label }}</span>
          <vx-icon
            aria-hidden="true"
            size="s"
            [class.invisible]="!option.checked"
          >
            check
          </vx-icon>
        </div>
      }
    </vx-menu>

    <vx-menu #radiusMenu="ngMenu" class="min-w-40">
      @for (option of radii(); track option.label) {
        <div
          role="menuitemradio"
          vxMenuItem
          [attr.aria-checked]="option.checked"
          [value]="option"
        >
          <span
            aria-hidden="true"
            class="vx-appearance-radius"
            [style.border-top-left-radius]="option.radius"
          ></span>
          <span class="grow">{{ option.label }}</span>
          <vx-icon
            aria-hidden="true"
            size="s"
            [class.invisible]="!option.checked"
          >
            check
          </vx-icon>
        </div>
      }
    </vx-menu>

    <vx-menu #densityMenu="ngMenu" class="min-w-40">
      @for (option of densities(); track option.label) {
        <div
          role="menuitemradio"
          vxMenuItem
          [attr.aria-checked]="option.checked"
          [value]="option"
        >
          <span class="grow">{{ option.label }}</span>
          <vx-icon
            aria-hidden="true"
            size="s"
            [class.invisible]="!option.checked"
          >
            check
          </vx-icon>
        </div>
      }
    </vx-menu>
  `,
  styles: `
    :host {
      display: contents;
    }

    .vx-appearance-swatch {
      flex-shrink: 0;
      width: 16px;
      height: 16px;
      border-radius: 9999px;
      background: var(--vx-appearance-swatch);
      box-shadow: inset 0 0 0 1px oklch(0 0 0 / 15%);
    }

    .vx-appearance-radius {
      flex-shrink: 0;
      width: 14px;
      height: 14px;
      border-top: 2px solid currentColor;
      border-left: 2px solid currentColor;
    }
  `,
})
export class AppearanceMenu {
  private readonly appearance = inject(AppearanceService);

  /** Accessible name of the button. */
  readonly label = input('Appearance');

  protected readonly themes = computed<ThemeOption[]>(() =>
    this.appearance.themes.map(theme => ({
      label: theme.displayName,
      checked: theme.name === this.appearance.theme(),
      swatch: scaleColor(theme.preset, 'primary', 700) ?? 'var(--primary)',
      select: () => this.appearance.setTheme(theme.name),
    }))
  );

  protected readonly colorSchemes = computed<AppearanceOption[]>(() =>
    COLOR_SCHEMES.map(({ value, label }) => ({
      label,
      checked: value === this.appearance.colorScheme(),
      select: () => this.appearance.setColorScheme(value),
    }))
  );

  protected readonly radii = computed<RadiusOption[]>(() =>
    RADII.map(({ value, label, preview }) => ({
      label,
      radius: preview,
      checked: value === this.appearance.radius(),
      select: () => this.appearance.setRadius(value),
    }))
  );

  protected readonly densities = computed<AppearanceOption[]>(() =>
    DENSITIES.map(({ value, label }) => ({
      label,
      checked: value === this.appearance.density(),
      select: () => this.appearance.setDensity(value),
    }))
  );

  protected readonly colorSchemeLabel = computed(() =>
    checkedLabel(this.colorSchemes())
  );
  protected readonly radiusLabel = computed(() => checkedLabel(this.radii()));
  protected readonly densityLabel = computed(() =>
    checkedLabel(this.densities())
  );

  protected select(option: unknown): void {
    if (isOption(option)) {
      option.select();
    }
  }
}

function checkedLabel(options: AppearanceOption[]): string {
  return options.find(option => option.checked)?.label ?? '';
}

/** Submenu parents emit their string value, choices their option. */
function isOption(value: unknown): value is AppearanceOption {
  return typeof value === 'object' && value !== null && 'select' in value;
}
