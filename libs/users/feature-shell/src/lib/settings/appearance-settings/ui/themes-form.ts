import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Divider } from '@eam-js/components/divider';
import { Label } from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { SelectComponent } from '@eam-js/components/select';
import { Switch } from '@eam-js/components/switch';
import { THEMES } from '@eam-js/core/common';
import { TranslocoDirective } from '@eam-js/core/i18n';

@Component({
  selector: 'themes-form',
  imports: [
    FormsModule,
    TranslocoDirective,
    Divider,
    Icon,
    Label,
    SelectComponent,
    Switch,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.secAppearance'">
      <h2 class="eamx-h5">
        {{ t('themes') }}
      </h2>

      <eamx-divider />

      <div class="flex items-center gap-3 p-3">
        <eamx-icon>color_lens</eamx-icon>
        <eamx-select
          bindLabel="displayName"
          bindValue="name"
          class="grow"
          [items]="themes"
          [ngModel]="theme()"
          [placeholder]="t('theme')"
          (ngModelChange)="onThemeSelect($event)"
        />
      </div>

      <div class="flex items-center gap-3 p-3">
        <eamx-icon>wb_incandescent</eamx-icon>

        <label class="flex items-center" eamxLabel for="rtl-switch">
          <eamx-switch
            class="mr-2"
            id="rtl-switch"
            [checked]="autoNightMode()"
            (checkedChange)="onAutoNightModeToggle($event)"
          />
          {{ t('autoNightMode') }}
        </label>
      </div>

      <div class="flex items-center gap-3 p-3">
        <eamx-icon>color_lens</eamx-icon>
        <eamx-select
          bindLabel="displayName"
          bindValue="name"
          class="grow"
          [items]="nightThemes"
          [ngModel]="nightTheme()"
          [placeholder]="t('nightTheme')"
          (ngModelChange)="onNightThemeSelect($event)"
        />
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemesForm {
  readonly theme = input<string | undefined>();
  readonly nightTheme = input<string | undefined>();
  readonly autoNightMode = input(false, { transform: booleanAttribute });

  readonly selectTheme = output<string>();
  readonly selectNightTheme = output<string>();
  readonly toggleAutoNightMode = output<boolean>();

  protected readonly themes = THEMES;
  protected readonly nightThemes = THEMES.filter(theme => theme.isDark);

  onThemeSelect($event: string) {
    this.selectTheme.emit($event);
  }

  onAutoNightModeToggle($event: boolean) {
    this.toggleAutoNightMode.emit($event);
  }

  onNightThemeSelect($event: string) {
    this.selectNightTheme.emit($event);
  }
}
