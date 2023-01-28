import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SettingsFacade } from '@eam-js/core';
import { ThemesFormComponent } from './themes-form/themes-form.component';

@Component({
  standalone: true,
  imports: [CommonModule, ThemesFormComponent],
  selector: 'appearance-settings',
  templateUrl: './appearance-settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class AppearanceSettingsComponent {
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
