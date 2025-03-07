import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { SelectComponent } from '@eam-js/components/select';
import { SettingsFacade } from '@eam-js/core';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  imports: [
    FormsModule,
    MatDividerModule,
    MatIconModule,
    MatSlideToggleModule,
    SelectComponent,
    TranslocoPipe,
  ],
  selector: 'preferences-settings',
  templateUrl: './preferences-settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class PreferencesSettingsComponent {
  #settingsFacade = inject(SettingsFacade);

  settings = toSignal(this.#settingsFacade.settings$, {
    requireSync: true,
  });

  language = this.settings().language;

  languages = [
    { name: 'en', displayName: 'English' },
    { name: 'de', displayName: 'German' },
  ];

  onLanguageSelect($event: string) {
    this.#settingsFacade.selectLanguage($event);
  }
}
