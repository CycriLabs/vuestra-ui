import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SettingsFacade } from '@eam-js/core';

@Component({
  selector: 'settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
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
