import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SettingsFacade } from '@eam-js/core';

@Component({
  selector: 'appearance-settings',
  templateUrl: './appearance-settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppearanceSettingsComponent {
  settings$ = this.settingsFacade.settings$;

  constructor(private readonly settingsFacade: SettingsFacade) {}

  onThemeSelect($event: string) {
    this.settingsFacade.selectTheme($event);
  }

  onNightThemeSelect($event: string) {
    this.settingsFacade.selectNightTheme($event);
  }

  onAutoNightModeToggle($event: boolean) {
    this.settingsFacade.setAutoNightMode($event);
  }
}
