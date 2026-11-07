import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { Dialog } from '@vuestra/components/dialog';
import { EmptyState } from '@vuestra/components/empty-state';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { RepeatPipe } from '@vuestra/components/repeat';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  AccountCardMini,
  AccountCardMiniSkeleton,
  groupAccounts,
} from '@vuestra/finances/ui';
import { truthy } from '@vuestra/utilities/rxjs';
import { TranslocoCurrencyPipe } from '@vuestra/core/l10n';
import { AccountsStore } from '../accounts.store';
import { CreateAccountDialog } from '../create-account-dialog';

@Component({
  selector: 'accounts-sidebar',
  imports: [
    TranslocoCurrencyPipe,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    EmptyState,
    Icon,
    RepeatPipe,
    AccountCardMini,
    AccountCardMiniSkeleton,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <div class="flex items-center justify-end gap-2">
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('actions.settings')"
          (click)="settings()"
        >
          <vx-icon>settings</vx-icon>
        </button>
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('actions.refresh')"
          (click)="refresh()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('sec-accounts.add-account')"
          (click)="addAccount()"
        >
          <vx-icon>add</vx-icon>
        </button>
      </div>

      <div class="flex flex-col gap-4">
        @if (accountsQuery.isLoading()) {
          <div class="flex flex-col gap-1">
            @for (i of 6 | repeat; track i) {
              <account-card-mini-skeleton />
            }
          </div>
        } @else if (accountsQuery.isError()) {
          <vx-api-error-box [query]="accountsQuery" />
        } @else {
          @for (group of groups(); track group.classification) {
            <section class="flex flex-col gap-1">
              <header class="flex items-center gap-2 px-2">
                <span class="text-muted-foreground grow text-xs uppercase">
                  {{ t('account-classifications.' + group.classification) }}
                </span>
                @if (group.currency) {
                  <span class="text-muted-foreground text-xs tabular-nums">
                    {{
                      group.total
                        | translocoCurrency: 'symbol' : {} : group.currency
                    }}
                  </span>
                }
              </header>
              @for (account of group.accounts; track account.id) {
                <account-card-mini [account]="account" />
              }
            </section>
          } @empty {
            <vx-empty-state
              icon="wallet"
              size="small"
              [text]="t('sec-settings.no-accounts-description')"
              [title]="t('sec-settings.no-accounts')"
            >
              <div slot="actions">
                <button vx-button (click)="addAccount()">
                  <vx-icon>add</vx-icon>
                  {{ t('sec-settings.add-account') }}
                </button>
              </div>
            </vx-empty-state>
          }
        }
      </div>
    </ng-container>
  `,
  host: {
    class: 'flex flex-col gap-2',
  },
})
export class AccountsSidebar {
  private readonly router = inject(Router);
  private readonly dialogService = inject(Dialog);
  private readonly store = inject(AccountsStore);

  protected readonly accountsQuery = this.store.accountsQuery;
  protected readonly groups = computed(() =>
    groupAccounts(this.store.entities())
  );

  refresh() {
    this.store.reload();
  }

  addAccount() {
    this.dialogService
      .open<boolean>(CreateAccountDialog)
      .closed.pipe(truthy())
      .subscribe(() => this.store.reload());
  }

  settings() {
    this.router.navigate(['finances', 'settings']);
  }
}
