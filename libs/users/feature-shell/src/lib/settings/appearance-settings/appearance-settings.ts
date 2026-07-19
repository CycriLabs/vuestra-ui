import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SettingsFacade } from '@eam-js/core/common';
import { LayoutForm } from './ui/layout-form';
import { ThemesForm } from './ui/themes-form';

@Component({
  selector: 'appearance-settings',
  imports: [LayoutForm, ThemesForm],
  template: `
    <themes-form
      [autoNightMode]="settings.autoNightMode()"
      [nightTheme]="settings.nightTheme()"
      [theme]="settings.theme()"
      (selectNightTheme)="onNightThemeSelect($event)"
      (selectTheme)="onThemeSelect($event)"
      (toggleAutoNightMode)="onAutoNightModeToggle($event)"
    />

    <layout-form [rtl]="settings.rtl()" (toggleRtl)="onToggleRtl($event)" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppearanceSettings {
  protected readonly settings = inject(SettingsFacade);

  onThemeSelect($event: string) {
    this.settings.selectTheme($event);
  }

  onNightThemeSelect($event: string) {
    this.settings.selectNightTheme($event);
  }

  onAutoNightModeToggle($event: boolean) {
    this.settings.setAutoNightMode($event);
  }

  onToggleRtl($event: boolean) {
    this.settings.toggleRtl($event);
  }
}
