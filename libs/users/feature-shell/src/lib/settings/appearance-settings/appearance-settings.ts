import { Component, inject } from '@angular/core';
import {
  type ColorScheme,
  ConfigService,
  SettingsFacade,
} from '@eam-js/core/common';
import { LayoutForm } from './ui/layout-form';
import { ThemesForm } from './ui/themes-form';

@Component({
  selector: 'appearance-settings',
  imports: [LayoutForm, ThemesForm],
  template: `
    <themes-form
      [colorScheme]="config.colorScheme()"
      [theme]="settings.theme()"
      (selectColorScheme)="onColorSchemeSelect($event)"
      (selectTheme)="onThemeSelect($event)"
    />

    <layout-form [rtl]="settings.rtl()" (toggleRtl)="onToggleRtl($event)" />
  `,
})
export class AppearanceSettings {
  protected readonly settings = inject(SettingsFacade);
  protected readonly config = inject(ConfigService);

  onThemeSelect($event: string) {
    this.settings.selectTheme($event);
  }

  onColorSchemeSelect($event: ColorScheme) {
    this.config.setColorScheme($event);
  }

  onToggleRtl($event: boolean) {
    this.settings.toggleRtl($event);
  }
}
