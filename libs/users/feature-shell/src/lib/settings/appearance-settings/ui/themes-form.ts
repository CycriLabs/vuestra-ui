import { Component, inject, input, output } from '@angular/core';
import { Divider } from '@vuestra/components/divider';
import { Icon } from '@vuestra/components/icon';
import {
  Select,
  SelectLabelDef,
  SelectOptionDef,
} from '@vuestra/components/select';
import {
  SelectButton,
  SelectButtonOption,
} from '@vuestra/components/select-button';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  type ColorSchemePreference,
  type DensityPreset,
  type RadiusPreset,
  scaleColor,
  ThemeService,
} from '@vuestra/styles';

@Component({
  selector: 'themes-form',
  imports: [
    TranslocoDirective,
    Divider,
    Icon,
    Select,
    SelectLabelDef,
    SelectOptionDef,
    SelectButton,
    SelectButtonOption,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.secAppearance'">
      <h2 class="text-3xl">
        {{ t('themes') }}
      </h2>

      <vx-divider />

      <div class="flex items-center gap-3 p-3">
        <vx-icon>color_lens</vx-icon>
        <vx-select
          bindLabel="displayName"
          bindValue="name"
          class="grow"
          [items]="themes"
          [placeholder]="t('theme')"
          [value]="theme()"
          (valueChange)="onThemeSelect($event)"
        >
          <ng-template let-item vxSelectLabel>
            <span class="flex min-w-0 items-center gap-2">
              <span
                aria-hidden="true"
                class="size-4 shrink-0 rounded-full bg-(--theme-swatch) ring-1 ring-black/15 ring-inset"
                data-test="theme-swatch"
                [style.--theme-swatch]="item.swatch"
              ></span>
              <span class="truncate">{{ item.displayName }}</span>
            </span>
          </ng-template>
          <ng-template let-item vxSelectOption>
            <span class="flex min-w-0 items-center gap-2">
              <span
                aria-hidden="true"
                class="size-4 shrink-0 rounded-full bg-(--theme-swatch) ring-1 ring-black/15 ring-inset"
                data-test="theme-swatch"
                [style.--theme-swatch]="item.swatch"
              ></span>
              <span class="truncate">{{ item.displayName }}</span>
            </span>
          </ng-template>
        </vx-select>
      </div>

      <div class="flex items-center gap-3 p-3">
        <vx-icon>contrast</vx-icon>
        <vx-select-button
          [attr.aria-label]="t('colorScheme')"
          [value]="colorScheme()"
          (valueChange)="onColorSchemeSelect($event)"
        >
          @for (option of colorSchemes; track option.value) {
            <vx-select-button-option
              [icon]="option.icon"
              [value]="option.value"
            >
              {{ t(option.label) }}
            </vx-select-button-option>
          }
        </vx-select-button>
      </div>

      <div class="flex items-center gap-3 p-3">
        <vx-icon>rounded_corner</vx-icon>
        <vx-select-button
          data-test="radius"
          [attr.aria-label]="t('radius')"
          [value]="radius()"
          (valueChange)="onRadiusSelect($event)"
        >
          @for (option of radii; track option.value) {
            <vx-select-button-option [value]="option.value">
              <span
                aria-hidden="true"
                class="size-3.5 shrink-0 border-t-2 border-l-2 border-current"
                [style.border-top-left-radius]="option.preview"
              ></span>
              {{ t(option.label) }}
            </vx-select-button-option>
          }
        </vx-select-button>
      </div>

      <div class="flex items-center gap-3 p-3">
        <vx-icon>density_medium</vx-icon>
        <vx-select-button
          data-test="density"
          [attr.aria-label]="t('density')"
          [value]="density()"
          (valueChange)="onDensitySelect($event)"
        >
          @for (option of densities; track option.value) {
            <vx-select-button-option [value]="option.value">
              {{ t(option.label) }}
            </vx-select-button-option>
          }
        </vx-select-button>
      </div>
    </ng-container>
  `,
})
export class ThemesForm {
  readonly theme = input<string | undefined>();
  readonly colorScheme = input.required<ColorSchemePreference>();
  /** Unset if the radius of the theme matches no preset. */
  readonly radius = input<RadiusPreset | undefined>();
  /** Unset if the spacing of the theme matches no preset. */
  readonly density = input<DensityPreset | undefined>();

  readonly selectTheme = output<string>();
  readonly selectColorScheme = output<ColorSchemePreference>();
  readonly selectRadius = output<RadiusPreset>();
  readonly selectDensity = output<DensityPreset>();

  protected readonly themes = inject(ThemeService).themes.map(theme => ({
    ...theme,
    swatch: scaleColor(theme.preset, 'primary', 700) ?? 'var(--primary)',
  }));
  protected readonly colorSchemes = [
    { value: 'light', icon: 'light_mode', label: 'colorSchemeLight' },
    { value: 'dark', icon: 'dark_mode', label: 'colorSchemeDark' },
    { value: 'auto', icon: 'brightness_auto', label: 'colorSchemeAuto' },
  ] as const;
  /** The preview shows the corner a little smaller than the preset. */
  protected readonly radii: {
    value: RadiusPreset;
    label: string;
    preview: string;
  }[] = [
    { value: 'none', label: 'radiusNone', preview: '0' },
    { value: 'sm', label: 'radiusSm', preview: '2px' },
    { value: 'md', label: 'radiusMd', preview: '4px' },
    { value: 'lg', label: 'radiusLg', preview: '6px' },
    { value: 'full', label: 'radiusFull', preview: '9999px' },
  ];
  protected readonly densities: { value: DensityPreset; label: string }[] = [
    { value: 'compact', label: 'densityCompact' },
    { value: 'default', label: 'densityDefault' },
    { value: 'comfortable', label: 'densityComfortable' },
  ];

  onThemeSelect($event: string | undefined | null) {
    if ($event) {
      this.selectTheme.emit($event);
    }
  }

  onColorSchemeSelect($event: ColorSchemePreference | null) {
    if ($event) {
      this.selectColorScheme.emit($event);
    }
  }

  onRadiusSelect($event: RadiusPreset | null | undefined) {
    if ($event) {
      this.selectRadius.emit($event);
    }
  }

  onDensitySelect($event: DensityPreset | null | undefined) {
    if ($event) {
      this.selectDensity.emit($event);
    }
  }
}
