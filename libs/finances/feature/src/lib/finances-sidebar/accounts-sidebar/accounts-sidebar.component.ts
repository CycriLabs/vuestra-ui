import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIconButton, MatMiniFabButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { Router } from '@angular/router';
import { NotificationComponent } from '@eam-js/components/notification';
import { truthy } from '@eam-js/utilities/rxjs';
import { AccountsStore } from '../../accounts.store';
import { CreateAccountDialogComponent } from '../../create-account-dialog/create-account-dialog.component';
import { AccountCardSkeletonComponent } from './account-card/account-card-skeleton';
import { AccountCardComponent } from './account-card/account-card.component';

@Component({
  imports: [
    MatIcon,
    MatIconButton,
    MatMiniFabButton,
    NotificationComponent,
    AccountCardSkeletonComponent,
    AccountCardComponent,
  ],
  selector: 'accounts-sidebar',
  templateUrl: 'accounts-sidebar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountsSidebarComponent {
  #router = inject(Router);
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
      .open<CreateAccountDialogComponent, void, boolean>(
        CreateAccountDialogComponent,
        {
          width: '500px',
          disableClose: true,
        }
      )
      .afterClosed()
      .pipe(truthy())
      .subscribe(() => this.#store.load());
  }

  settings() {
    this.#router.navigate(['finances', 'settings']);
  }
}
