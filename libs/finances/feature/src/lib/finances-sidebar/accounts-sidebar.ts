import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { Dialog } from '@eam-js/components/dialog';
import { EmptyState } from '@eam-js/components/empty-state';
import { Icon } from '@eam-js/components/icon';
import { ApiErrorBox } from '@eam-js/components/notification';
import { RepeatPipe } from '@eam-js/components/repeat';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { AccountCardMini, AccountCardMiniSkeleton } from '@eam-js/finances/ui';
import { truthy } from '@eam-js/utilities/rxjs';
import { AccountsStore } from '../accounts.store';
import { CreateAccountDialog } from '../create-account-dialog';

@Component({
  selector: 'accounts-sidebar',
  imports: [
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
        <button variant="outline" vx-button (click)="settings()">
          <vx-icon>settings</vx-icon>
        </button>
        <button vx-button (click)="refresh()">
          <vx-icon>refresh</vx-icon>
        </button>
        <button vx-button (click)="addAccount()">
          <vx-icon>add</vx-icon>
        </button>
      </div>

      <div class="flex flex-col gap-2">
        @if (accountsQuery.isLoading()) {
          @for (i of 6 | repeat; track i) {
            <account-card-mini-skeleton />
          }
        } @else if (accountsQuery.isError()) {
          <vx-api-error-box [query]="accountsQuery" />
        } @else {
          @for (account of accounts(); track account.id) {
            <account-card-mini [account]="account" />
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
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'flex flex-col gap-2',
  },
})
export class AccountsSidebar {
  private readonly router = inject(Router);
  private readonly dialogService = inject(Dialog);
  private readonly store = inject(AccountsStore);

  protected readonly accountsQuery = this.store.accountsQuery;
  protected readonly accounts = this.store.entities;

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
