import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { MatDialog, MatDialogModule } from '@eam-js/components/dialog';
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
    MatDialogModule,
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
      <div class="mb-2 flex items-center gap-2">
        <h3>{{ t('portfolio') }}</h3>

        <div class="grow"></div>

        <button eamx-button variant="outline" (click)="settings()">
          <eamx-icon>settings</eamx-icon>
        </button>
        <button eamx-button (click)="refresh()">
          <eamx-icon>refresh</eamx-icon>
        </button>
        <button eamx-button (click)="addAccount()">
          <eamx-icon>add</eamx-icon>
        </button>
      </div>

      <div class="flex flex-col gap-2">
        @if (isAccountsLoading()) {
          @for (i of 6 | repeat; track i) {
            <account-card-mini-skeleton />
          }
        } @else if (accountsError()) {
          <eamx-api-error-box [query]="accountsQuery" />
        } @else {
          @for (account of accounts(); track account.id) {
            <account-card-mini [account]="account" />
          } @empty {
            <eamx-empty-state
              icon="wallet"
              size="small"
              [text]="t('sec-settings.no-accounts-description')"
              [title]="t('sec-settings.no-accounts')"
            >
              <div slot="actions">
                <button eamx-button (click)="addAccount()">
                  <eamx-icon>add</eamx-icon>
                  {{ t('sec-settings.add-account') }}
                </button>
              </div>
            </eamx-empty-state>
          }
        }
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountsSidebar {
  private readonly router = inject(Router);
  private readonly dialogService = inject(MatDialog);
  private readonly store = inject(AccountsStore);

  protected readonly accountsQuery = this.store.accounts;
  protected readonly accounts = this.store.entities;
  protected readonly accountsError = this.store.error;
  protected readonly isAccountsLoading = this.store.accounts.isLoading;

  refresh() {
    this.store.reload();
  }

  addAccount() {
    this.dialogService
      .open<CreateAccountDialog, void, boolean>(CreateAccountDialog)
      .afterClosed()
      .pipe(truthy())
      .subscribe(() => this.store.reload());
  }

  settings() {
    this.router.navigate(['finances', 'settings']);
  }
}
