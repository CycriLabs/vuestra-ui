import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Dialog } from '@eam-js/components/dialog';
import { Icon } from '@eam-js/components/icon';
import { KbdComponent } from '@eam-js/components/kbd';
import { ListImports } from '@eam-js/components/list';
import { TranslocoDirective } from '@eam-js/core/i18n';

@Component({
  selector: 'settings-sidebar',
  imports: [RouterLink, TranslocoDirective, Icon, KbdComponent, ListImports],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-settings'">
      <div class="mb-3 flex items-center gap-2">
        <div
          class="flex cursor-pointer items-center gap-2"
          [routerLink]="['/finances']"
        >
          <eamx-icon>chevron_left</eamx-icon>
          <span class="eamx-text-base eamx-text-bold">{{ t('back') }}</span>
        </div>
        <eamx-kbd size="sm">ESC</eamx-kbd>
      </div>

      <section>
        <eamx-list>
          <eamx-list-subheader [label]="t('accounts')" />

          <eamx-list-item>
            <eamx-icon>wallet</eamx-icon>
            <a [routerLink]="['settings', 'portfolio']">
              {{ t('portfolio') }}
            </a>
          </eamx-list-item>

          <eamx-list-item>
            <eamx-icon>candlestick_chart</eamx-icon>
            <a [routerLink]="['settings', 'securities']">
              {{ t('securities') }}
            </a>
          </eamx-list-item>

          <eamx-list-item>
            <eamx-icon>apartment</eamx-icon>
            <a [routerLink]="['settings', 'institutions']">
              {{ t('institutions') }}
            </a>
          </eamx-list-item>

          <eamx-list-subheader [label]="t('transactions')" />

          <eamx-list-item>
            <eamx-icon>category</eamx-icon>
            <a [routerLink]="['settings', 'categories']">
              {{ t('categories') }}
            </a>
          </eamx-list-item>
          <eamx-list-item>
            <eamx-icon>point_of_sale</eamx-icon>
            <a [routerLink]="['settings', 'merchants']">
              {{ t('merchants') }}
            </a>
          </eamx-list-item>
          <eamx-list-item>
            <eamx-icon>sell</eamx-icon>
            <a [routerLink]="['settings', 'tags']">
              {{ t('tags') }}
            </a>
          </eamx-list-item>
          <eamx-list-item>
            <eamx-icon>rule_settings</eamx-icon>
            <a [routerLink]="['settings', 'rules']">
              {{ t('rules') }}
            </a>
          </eamx-list-item>
        </eamx-list>
      </section>
    </ng-container>
  `,
  host: {
    '(window:keyup.esc)': 'handleKeyEvent()',
  },
})
export class SettingsSidebar {
  private readonly router = inject(Router);
  private readonly dialogService = inject(Dialog);

  handleKeyEvent() {
    // the settings view heavily works with dialogs; if a dialog is open,
    // we do not want to leave via ESC key
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }
    this.router.navigate(['finances']);
  }
}
