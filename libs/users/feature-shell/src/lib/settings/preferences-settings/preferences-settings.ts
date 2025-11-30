import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { DividerComponent } from '@eam-js/components/divider';
import { Icon } from '@eam-js/components/icon';
import { SelectComponent } from '@eam-js/components/select';
import { SettingsFacade } from '@eam-js/core/common';
import { translate, TranslocoDirective } from '@eam-js/core/i18n';

@Component({
  selector: 'preferences-settings',
  imports: [
    FormsModule,
    DividerComponent,
    Icon,
    MatSlideToggleModule,
    TranslocoDirective,
    SelectComponent,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.secPreferences'">
      <h2 class="mat-h2 m-0">
        {{ t('languageAndRegion') }}
      </h2>

      <eamx-divider />

      <div class="flex items-center gap-3 p-3">
        <eamx-icon>translate</eamx-icon>
        <eamx-select
          bindLabel="displayName"
          bindValue="name"
          class="grow"
          [items]="languages"
          [ngModel]="language()"
          [placeholder]="t('language')"
          (ngModelChange)="onLanguageSelect($event)"
        />
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PreferencesSettings {
  private readonly settingsFacade = inject(SettingsFacade);

  private readonly settings = toSignal(this.settingsFacade.settings$, {
    requireSync: true,
  });

  protected readonly language = computed(() => this.settings().language);
  // TODO: this is not directly translated when switching language
  protected readonly languages = [
    { name: 'en', displayName: translate('settings.english') },
    { name: 'de', displayName: translate('settings.german') },
  ];

  onLanguageSelect($event: string) {
    this.settingsFacade.selectLanguage($event);
  }
}
