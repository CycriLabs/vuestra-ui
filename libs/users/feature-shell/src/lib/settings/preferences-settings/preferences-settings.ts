import { Component, inject } from '@angular/core';
import { Divider } from '@eam-js/components/divider';
import { Icon } from '@eam-js/components/icon';
import { SelectV2 } from '@eam-js/components/select-v2';
import { SettingsFacade } from '@eam-js/core/common';
import { translate, TranslocoDirective } from '@eam-js/core/i18n';

@Component({
  selector: 'preferences-settings',
  imports: [TranslocoDirective, Divider, Icon, SelectV2],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.secPreferences'">
      <h2 class="eamx-h5">
        {{ t('languageAndRegion') }}
      </h2>

      <eamx-divider />

      <div class="flex items-center gap-3 p-3">
        <eamx-icon>translate</eamx-icon>
        <eamx-select-v2
          bindLabel="displayName"
          bindValue="name"
          class="grow"
          [items]="languages"
          [placeholder]="t('language')"
          [value]="language()"
          (valueChange)="onLanguageSelect($event)"
        />
      </div>
    </ng-container>
  `,
})
export class PreferencesSettings {
  private readonly settingsFacade = inject(SettingsFacade);

  protected readonly language = this.settingsFacade.language;
  // TODO: this is not directly translated when switching language
  protected readonly languages = [
    { name: 'en', displayName: translate('settings.english') },
    { name: 'de', displayName: translate('settings.german') },
  ];

  onLanguageSelect($event: string | null) {
    if ($event) {
      this.settingsFacade.selectLanguage($event);
    }
  }
}
