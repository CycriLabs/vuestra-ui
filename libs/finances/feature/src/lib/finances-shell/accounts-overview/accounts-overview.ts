import { Component, computed, inject } from '@angular/core';
import { HasPermission } from '@vuestra/access/shared';
import { Button } from '@vuestra/components/button';
import { Dialog } from '@vuestra/components/dialog';
import { EmptyState } from '@vuestra/components/empty-state';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { RepeatPipe } from '@vuestra/components/repeat';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  AccountCard,
  AccountCardSkeleton,
  groupAccounts,
} from '@vuestra/finances/ui';
import { truthy } from '@vuestra/utilities/rxjs';
import { TranslocoCurrencyPipe } from '@vuestra/core/l10n';
import { AccountsStore } from '../../accounts.store';
import { CreateAccountDialog } from '../../create-account-dialog';

@Component({
  selector: 'accounts-overview',
  imports: [
    HasPermission,
    TranslocoCurrencyPipe,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    EmptyState,
    Icon,
    FeatureShellActions,
    RepeatPipe,
    AccountCard,
    AccountCardSkeleton,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <ng-container *vxShellActions>
        <button
          *vxHasPermission="'accounting.accounts.create'"
          vx-button
          (click)="addAccount()"
        >
          <vx-icon>add</vx-icon> {{ t('sec-accounts.add-account') }}
        </button>

        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('actions.refresh')"
          (click)="refresh()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
      </ng-container>

      @if (accountsQuery.isLoading()) {
        <div class="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3">
          @for (i of 6 | repeat; track i) {
            <account-card-skeleton />
          }
        </div>
      } @else if (accountsQuery.isError()) {
        <vx-api-error-box [query]="accountsQuery" />
      } @else {
        <div class="flex flex-col gap-6">
          @for (group of groups(); track group.classification) {
            <section class="flex flex-col gap-3">
              <header class="flex items-baseline gap-2">
                <h2 class="grow font-semibold">
                  {{ t('account-classifications.' + group.classification) }}
                  <span class="text-muted-foreground text-xs">
                    ({{ group.accounts.length }})
                  </span>
                </h2>
                @if (group.currency) {
                  <span class="font-semibold tabular-nums">
                    {{
                      group.total
                        | translocoCurrency: 'symbol' : {} : group.currency
                    }}
                  </span>
                }
              </header>
              <div
                class="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3"
              >
                @for (account of group.accounts; track account.id) {
                  <account-card [account]="account" />
                }
              </div>
            </section>
          } @empty {
            <vx-empty-state
              icon="wallet"
              [text]="t('sec-settings.no-accounts-description')"
              [title]="t('sec-settings.no-accounts')"
            >
              <div class="flex gap-2" slot="actions">
                <button
                  *vxHasPermission="'accounting.accounts.create'"
                  vx-button
                  (click)="addAccount()"
                >
                  <vx-icon>add</vx-icon>
                  {{ t('sec-settings.add-account') }}
                </button>
              </div>
            </vx-empty-state>
          }
        </div>
      }
    </ng-container>
  `,
})
export class AccountsOverview {
  private readonly dialogService = inject(Dialog);
  private readonly accountsStore = inject(AccountsStore);

  protected readonly accountsQuery = this.accountsStore.accountsQuery;
  protected readonly groups = computed(() =>
    groupAccounts(this.accountsStore.entities())
  );

  addAccount() {
    this.dialogService
      .open<boolean>(CreateAccountDialog)
      .closed.pipe(truthy())
      .subscribe(() => this.accountsStore.reload());
  }

  refresh() {
    this.accountsStore.reload();
  }
}
