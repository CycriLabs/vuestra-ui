import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { SettingsFacade } from '@eam-js/core';
import { ThemesFormComponent } from './themes-form/themes-form.component';

@Component({
  imports: [JsonPipe, ThemesFormComponent],
  selector: 'appearance-settings',
  templateUrl: './appearance-settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class AppearanceSettingsComponent {
  #settingsFacade = inject(SettingsFacade);

  settings = toSignal(this.#settingsFacade.settings$);

  onThemeSelect($event: string) {
    this.#settingsFacade.selectTheme($event);
  }

  onNightThemeSelect($event: string) {
    this.#settingsFacade.selectNightTheme($event);
  }

  onAutoNightModeToggle($event: boolean) {
    this.#settingsFacade.setAutoNightMode($event);
  }
}
