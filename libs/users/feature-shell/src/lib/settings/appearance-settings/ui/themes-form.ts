import { Component, inject, input, output } from '@angular/core';
import { Divider } from '@vuestra/components/divider';
import { Icon } from '@vuestra/components/icon';
import { Select } from '@vuestra/components/select';
import {
  SelectButton,
  SelectButtonOption,
} from '@vuestra/components/select-button';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { type ColorSchemePreference, ThemeService } from '@vuestra/styles';

@Component({
  selector: 'themes-form',
  imports: [
    TranslocoDirective,
    Divider,
    Icon,
    Select,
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
        />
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
    </ng-container>
  `,
})
export class ThemesForm {
  readonly theme = input<string | undefined>();
  readonly colorScheme = input.required<ColorSchemePreference>();

  readonly selectTheme = output<string>();
  readonly selectColorScheme = output<ColorSchemePreference>();

  protected readonly themes = inject(ThemeService).themes;
  protected readonly colorSchemes = [
    { value: 'light', icon: 'light_mode', label: 'colorSchemeLight' },
    { value: 'dark', icon: 'dark_mode', label: 'colorSchemeDark' },
    { value: 'auto', icon: 'brightness_auto', label: 'colorSchemeAuto' },
  ] as const;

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
}
