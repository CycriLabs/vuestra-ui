import { Component, inject } from '@angular/core';
import { Divider } from '@vuestra/components/divider';
import { Icon } from '@vuestra/components/icon';
import { Select } from '@vuestra/components/select';
import { SettingsFacade } from '@vuestra/core/common';
import { translate, TranslocoDirective } from '@vuestra/core/i18n';

@Component({
  selector: 'preferences-settings',
  imports: [TranslocoDirective, Divider, Icon, Select],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.secPreferences'">
      <h2 class="text-3xl">
        {{ t('languageAndRegion') }}
      </h2>

      <vx-divider />

      <div class="flex items-center gap-3 p-3">
        <vx-icon>translate</vx-icon>
        <vx-select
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
