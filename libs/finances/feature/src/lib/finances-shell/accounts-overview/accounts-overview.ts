import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton, MatMiniFabButton } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { EmptyState } from '@eam-js/components/empty-state';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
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
    TranslocoDirective,
    MatButton,
    MatDialogModule,
    MatIcon,
    MatMiniFabButton,
    ApiErrorBox,
    EmptyState,
    HeadingActionsPortalComponent,
    RepeatPipe,
    AccountCard,
    AccountCardSkeleton,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <eamx-heading-actions-portal id="finances-shell-actions__portal">
        <button mat-flat-button (click)="addAccount()">
          <mat-icon>add</mat-icon> {{ t('sec-accounts.add-account') }}
        </button>

        <button mat-mini-fab (click)="refresh()">
          <mat-icon>refresh</mat-icon>
        </button>
      </eamx-heading-actions-portal>

      @if (isAccountsLoading()) {
        <div class="flex flex-wrap gap-2">
          @for (i of 6 | repeat; track i) {
            <account-card-skeleton class="grow col-3 p-0" />
          }
        </div>
      } @else if (accountsError()) {
        <eamx-api-error-box [query]="accountsQuery" />
      } @else {
        <div class="flex flex-wrap gap-2">
          @for (account of accounts(); track account.id) {
            <account-card class="grow col-3 p-0" [account]="account" />
          } @empty {
            <eamx-empty-state
              icon="wallet"
              [text]="t('sec-settings.no-accounts-description')"
              [title]="t('sec-settings.no-accounts')"
            >
              <div class="flex gap-2" slot="actions">
                <button mat-stroked-button (click)="addAccount()">
                  <mat-icon>add</mat-icon>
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
