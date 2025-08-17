import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton, MatMiniFabButton } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { NotificationComponent } from '@eam-js/components/notification';
import { RepeatPipe } from '@eam-js/components/repeat';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { truthy } from '@eam-js/utilities/rxjs';
import { AccountsStore } from '../../accounts.store';
import { CreateAccountDialog } from '../../create-account-dialog';
import { AccountCard } from './account-card';
import { AccountCardSkeleton } from './account-card-skeleton';

@Component({
  imports: [
    TranslocoDirective,
    MatButton,
    MatDialogModule,
    MatIcon,
    MatMiniFabButton,
    HeadingActionsPortalComponent,
    NotificationComponent,
    AccountCard,
    AccountCardSkeleton,
    RepeatPipe,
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
        <div class="d-flex flex-wrap gap-2">
          @for (i of 6 | repeat; track i) {
            <account-card-skeleton class="flex-grow-1 col-3 p-0" />
          }
        </div>
      } @else if (accountsError()) {
        <eamx-notification type="error">
          {{ accountsError() }}
        </eamx-notification>
      } @else {
        <div class="d-flex flex-wrap gap-2">
          @for (account of accounts(); track account.id) {
            <account-card class="flex-grow-1 col-3 p-0" [account]="account" />
          }
        </div>
      }
    </ng-container>
  `,
  selector: 'accounts-overview',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountsOverview {
  private readonly dialogService = inject(MatDialog);
  private readonly accountsStore = inject(AccountsStore);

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
