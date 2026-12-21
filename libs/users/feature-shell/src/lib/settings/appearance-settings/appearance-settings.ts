import { Component, inject } from '@angular/core';
import { SettingsFacade } from '@vuestra/core/common';
import {
  AppearanceService,
  type ColorSchemePreference,
  type DensityPreset,
  type RadiusPreset,
} from '@vuestra/styles';
import { LayoutForm } from './ui/layout-form';
import { ThemesForm } from './ui/themes-form';

@Component({
  selector: 'appearance-settings',
  imports: [LayoutForm, ThemesForm],
  template: `
    <themes-form
      [colorScheme]="appearance.colorScheme()"
      [density]="appearance.density()"
      [radius]="appearance.radius()"
      [theme]="appearance.theme()"
      (selectColorScheme)="onColorSchemeSelect($event)"
      (selectDensity)="onDensitySelect($event)"
      (selectRadius)="onRadiusSelect($event)"
      (selectTheme)="onThemeSelect($event)"
    />

    <layout-form [rtl]="settings.rtl()" (toggleRtl)="onToggleRtl($event)" />
  `,
})
export class AppearanceSettings {
  protected readonly settings = inject(SettingsFacade);
  protected readonly appearance = inject(AppearanceService);

  onThemeSelect($event: string) {
    this.appearance.setTheme($event);
  }

  onColorSchemeSelect($event: ColorSchemePreference) {
    this.appearance.setColorScheme($event);
  }

  onRadiusSelect($event: RadiusPreset) {
    this.appearance.setRadius($event);
  }

  onDensitySelect($event: DensityPreset) {
    this.appearance.setDensity($event);
  }

  onToggleRtl($event: boolean) {
    this.settings.toggleRtl($event);
  }
}
