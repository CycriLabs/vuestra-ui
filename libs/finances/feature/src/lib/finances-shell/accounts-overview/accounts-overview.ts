import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { MatDialog, MatDialogModule } from '@eam-js/components/dialog';
import { EmptyState } from '@eam-js/components/empty-state';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { Icon } from '@eam-js/components/icon';
import { ApiErrorBox } from '@eam-js/components/notification';
import { RepeatPipe } from '@eam-js/components/repeat';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { AccountCard, AccountCardSkeleton } from '@eam-js/finances/ui';
import { truthy } from '@eam-js/utilities/rxjs';
import { AccountsStore } from '../../accounts.store';
import { CreateAccountDialog } from '../../create-account-dialog';

@Component({
  selector: 'accounts-overview',
  imports: [
    MatDialogModule,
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

      @if (isAccountsLoading()) {
        <div class="flex flex-wrap gap-2">
          @for (i of 6 | repeat; track i) {
            <account-card-skeleton class="col-3 grow p-0" />
          }
        </div>
      } @else if (accountsError()) {
        <eamx-api-error-box [query]="accountsQuery" />
      } @else {
        <div class="flex flex-wrap gap-2">
          @for (account of accounts(); track account.id) {
            <account-card class="col-3 grow p-0" [account]="account" />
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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountsOverview {
  private readonly dialogService = inject(MatDialog);
  private readonly accountsStore = inject(AccountsStore);

  protected readonly accountsQuery = this.accountsStore.accounts;
  protected readonly accounts = this.accountsStore.entities;
  protected readonly isAccountsLoading = this.accountsStore.accounts.isLoading;
  protected readonly accountsError = this.accountsStore.error;

  addAccount() {
    this.dialogService
      .open<CreateAccountDialog, void, boolean>(CreateAccountDialog)
      .afterClosed()
      .pipe(truthy())
      .subscribe(() => this.accountsStore.reload());
  }

  refresh() {
    this.accountsStore.reload();
  }
}
