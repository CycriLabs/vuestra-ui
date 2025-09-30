import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { SelectComponent } from '@eam-js/components/select';
import { SettingsFacade } from '@eam-js/core';
import { TranslocoPipe } from '@eam-js/core/i18n';

@Component({
  selector: 'preferences-settings',
  imports: [
    FormsModule,
    MatDividerModule,
    MatIconModule,
    MatSlideToggleModule,
    SelectComponent,
    TranslocoPipe,
  ],
  templateUrl: './preferences-settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PreferencesSettingsComponent {
  private readonly settingsFacade = inject(SettingsFacade);

  private readonly settings = toSignal(this.settingsFacade.settings$, {
    requireSync: true,
  });

  protected readonly language = computed(() => this.settings().language);
  protected readonly languages = [
    { name: 'en', displayName: 'English' },
    { name: 'de', displayName: 'German' },
  ];

  onLanguageSelect($event: string) {
    this.settingsFacade.selectLanguage($event);
  }
}
