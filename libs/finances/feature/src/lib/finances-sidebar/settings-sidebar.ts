import { Component, DestroyRef, DOCUMENT, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Dialog } from '@vuestra/components/dialog';
import { Icon } from '@vuestra/components/icon';
import { KbdComponent } from '@vuestra/components/kbd';
import { ListImports } from '@vuestra/components/list';
import { TranslocoDirective } from '@vuestra/core/i18n';

/**
 * What closes on Escape: popups and the app sidebar as an off-canvas panel.
 * Tooltips and toasts don't count.
 */
const OPEN_POPUP =
  '.cdk-overlay-pane :is([role="dialog"], [role="menu"], [role="listbox"], [role="grid"]), [aria-modal="true"]';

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
          <vx-icon>chevron_left</vx-icon>
          <span class="text-base font-bold">{{ t('back') }}</span>
        </div>
        <vx-kbd size="sm">ESC</vx-kbd>
      </div>

      <section>
        <vx-list>
          <vx-list-subheader [label]="t('accounts')" />

          <vx-list-item>
            <vx-icon>wallet</vx-icon>
            <a [routerLink]="['settings', 'portfolio']">
              {{ t('portfolio') }}
            </a>
          </vx-list-item>

          <vx-list-item>
            <vx-icon>candlestick_chart</vx-icon>
            <a [routerLink]="['settings', 'securities']">
              {{ t('securities') }}
            </a>
          </vx-list-item>

          <vx-list-item>
            <vx-icon>currency_exchange</vx-icon>
            <a [routerLink]="['settings', 'exchange-rates']">
              {{ t('exchange-rates') }}
            </a>
          </vx-list-item>

          <vx-list-item>
            <vx-icon>apartment</vx-icon>
            <a [routerLink]="['settings', 'institutions']">
              {{ t('institutions') }}
            </a>
          </vx-list-item>

          <vx-list-subheader [label]="t('transactions')" />

          <vx-list-item>
            <vx-icon>category</vx-icon>
            <a [routerLink]="['settings', 'categories']">
              {{ t('categories') }}
            </a>
          </vx-list-item>
          <vx-list-item>
            <vx-icon>point_of_sale</vx-icon>
            <a [routerLink]="['settings', 'merchants']">
              {{ t('merchants') }}
            </a>
          </vx-list-item>
          <vx-list-item>
            <vx-icon>sell</vx-icon>
            <a [routerLink]="['settings', 'tags']">
              {{ t('tags') }}
            </a>
          </vx-list-item>
          <vx-list-item>
            <vx-icon>rule_settings</vx-icon>
            <a [routerLink]="['settings', 'rules']">
              {{ t('rules') }}
            </a>
          </vx-list-item>
        </vx-list>
      </section>
    </ng-container>
  `,
})
export class SettingsSidebar {
  private readonly router = inject(Router);
  private readonly dialogService = inject(Dialog);
  private readonly document = inject(DOCUMENT);

  constructor() {
    // Runs in the capture phase, before a popup closes on the same key. Menu
    // triggers also stop the event, even while their menu is closed.
    const onKeydown = (event: KeyboardEvent) => this.onKeydown(event);
    this.document.addEventListener('keydown', onKeydown, { capture: true });
    inject(DestroyRef).onDestroy(() =>
      this.document.removeEventListener('keydown', onKeydown, { capture: true })
    );
  }

  /** Leaves the settings on Escape, unless the key closes something. */
  private onKeydown(event: KeyboardEvent) {
    if (
      event.key !== 'Escape' ||
      event.repeat ||
      this.dialogService.openDialogs.length > 0 ||
      this.document.querySelector(OPEN_POPUP)
    ) {
      return;
    }
    this.router.navigate(['finances']);
  }
}
