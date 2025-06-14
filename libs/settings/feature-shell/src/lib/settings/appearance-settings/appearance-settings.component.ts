import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { SettingsFacade } from '@eam-js/core';
import { LayoutFormComponent } from './layout-form/layout-form.component';
import { ThemesFormComponent } from './themes-form/themes-form.component';

@Component({
  imports: [LayoutFormComponent, ThemesFormComponent],
  selector: 'appearance-settings',
  templateUrl: './appearance-settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppearanceSettingsComponent {
  #settingsFacade = inject(SettingsFacade);

  settings = toSignal(this.#settingsFacade.settings$, {
    requireSync: true,
  });

  onThemeSelect($event: string) {
    this.#settingsFacade.selectTheme($event);
  }

  onNightThemeSelect($event: string) {
    this.#settingsFacade.selectNightTheme($event);
  }

  onAutoNightModeToggle($event: boolean) {
    this.#settingsFacade.setAutoNightMode($event);
  }

  onToggleRtl($event: boolean) {
    this.#settingsFacade.toggleRtl($event);
  }
}
