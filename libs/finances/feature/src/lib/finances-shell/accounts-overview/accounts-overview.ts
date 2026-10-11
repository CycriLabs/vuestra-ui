import { Component, computed, inject } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { Dialog } from '@eam-js/components/dialog';
import { EmptyState } from '@eam-js/components/empty-state';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { Icon } from '@eam-js/components/icon';
import { ApiErrorBox } from '@eam-js/components/notification';
import { RepeatPipe } from '@eam-js/components/repeat';
import { TranslocoDirective } from '@eam-js/core/i18n';
import {
  AccountCard,
  AccountCardSkeleton,
  groupAccounts,
} from '@eam-js/finances/ui';
import { truthy } from '@eam-js/utilities/rxjs';
import { TranslocoCurrencyPipe } from '@eam-js/core/l10n';
import { AccountsStore } from '../../accounts.store';
import { CreateAccountDialog } from '../../create-account-dialog';

@Component({
  selector: 'accounts-overview',
  imports: [
    TranslocoCurrencyPipe,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    EmptyState,
    Icon,
    HeadingActionsPortalComponent,
    RepeatPipe,
    AccountCard,
    AccountCardSkeleton,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <eamx-heading-actions-portal id="finances-shell-actions__portal">
        <button eamx-button (click)="addAccount()">
          <eamx-icon>add</eamx-icon> {{ t('sec-accounts.add-account') }}
        </button>

        <button eamx-button (click)="refresh()">
          <eamx-icon>refresh</eamx-icon>
        </button>
      </eamx-heading-actions-portal>

      @if (accountsQuery.isLoading()) {
        <div class="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3">
          @for (i of 6 | repeat; track i) {
            <account-card-skeleton />
          }
        </div>
      } @else if (accountsQuery.isError()) {
        <eamx-api-error-box [query]="accountsQuery" />
      } @else {
        <div class="flex flex-col gap-6">
          @for (group of groups(); track group.classification) {
            <section class="flex flex-col gap-3">
              <header class="flex items-baseline gap-2">
                <h2 class="eamx-text-semibold grow">
                  {{ t('account-classifications.' + group.classification) }}
                  <span class="eamx-text-muted-xs">
                    ({{ group.accounts.length }})
                  </span>
                </h2>
                @if (group.currency) {
                  <span class="eamx-text-semibold tabular-nums">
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
            <eamx-empty-state
              icon="wallet"
              [text]="t('sec-settings.no-accounts-description')"
              [title]="t('sec-settings.no-accounts')"
            >
              <div class="flex gap-2" slot="actions">
                <button eamx-button (click)="addAccount()">
                  <eamx-icon>add</eamx-icon>
                  {{ t('sec-settings.add-account') }}
                </button>
              </div>
            </eamx-empty-state>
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
