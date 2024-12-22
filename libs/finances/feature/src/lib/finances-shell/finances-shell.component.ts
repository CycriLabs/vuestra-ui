import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatMiniFabButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { RouterOutlet } from '@angular/router';
import { NotificationComponent } from '@eam-js/components/notification';
import { AccountsStore } from '../accounts.store';
import { CreateAccountDialogComponent } from '../create-account-dialog/create-account-dialog.component';
import { AccountCardSkeletonComponent } from './account-card/account-card-skeleton';
import { AccountCardComponent } from './account-card/account-card.component';

@Component({
  imports: [
    RouterOutlet,
    MatIcon,
    MatMiniFabButton,
    NotificationComponent,
    AccountCardSkeletonComponent,
    AccountCardComponent,
  ],
  selector: 'finances-shell',
  templateUrl: './finances-shell.component.html',
  styleUrl: 'finances-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [AccountsStore],
})
export class FinancesShellComponent {
  #dialogService = inject(MatDialog);
  #store = inject(AccountsStore);

  accounts = this.#store.accounts;
  accountsError = this.#store.accountsError;
  isAccountsLoading = this.#store.isAccountsLoading;

  refresh() {
    this.#store.load();
  }

  addAccount() {
    this.#dialogService
      .open<CreateAccountDialogComponent>(CreateAccountDialogComponent, {
        width: '500px',
        disableClose: true,
      })
      .afterClosed()
      .subscribe(() => this.#store.load());
  }
}
