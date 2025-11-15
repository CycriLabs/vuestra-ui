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
import { SettingsFacade } from '@eam-js/core/common';
import { translate, TranslocoDirective } from '@eam-js/core/i18n';

@Component({
  selector: 'preferences-settings',
  imports: [
    FormsModule,
    MatDividerModule,
    MatIconModule,
    MatSlideToggleModule,
    TranslocoDirective,
    SelectComponent,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.secPreferences'">
      <h2 class="mat-h2 m-0">
        {{ t('languageAndRegion') }}
      </h2>

      <mat-divider />

      <div class="d-flex align-items-center p-3 gap-3">
        <mat-icon>translate</mat-icon>
        <eamx-select
          bindLabel="displayName"
          bindValue="name"
          class="flex-grow-1"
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
