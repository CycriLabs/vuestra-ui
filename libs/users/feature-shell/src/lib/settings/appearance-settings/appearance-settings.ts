import { Component, inject } from '@angular/core';
import { SettingsFacade } from '@vuestra/core/common';
import { AppearanceService, type ColorSchemePreference } from '@vuestra/styles';
import { LayoutForm } from './ui/layout-form';
import { ThemesForm } from './ui/themes-form';

@Component({
  selector: 'appearance-settings',
  imports: [LayoutForm, ThemesForm],
  template: `
    <themes-form
      [colorScheme]="appearance.colorScheme()"
      [theme]="appearance.theme()"
      (selectColorScheme)="onColorSchemeSelect($event)"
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

  onToggleRtl($event: boolean) {
    this.settings.toggleRtl($event);
  }
}
