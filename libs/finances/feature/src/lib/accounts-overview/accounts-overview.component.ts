import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton, MatMiniFabButton } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { BadgeComponent } from '@eam-js/components/badge';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { NotificationComponent } from '@eam-js/components/notification';
import { AccountStatusPipe } from '@eam-js/finances/ui';
import { truthy } from '@eam-js/utilities/rxjs';
import { AccountsStore } from '../accounts.store';
import { CreateAccountDialogComponent } from '../create-account-dialog/create-account-dialog.component';

@Component({
  imports: [
    RouterLink,
    MatButton,
    MatCardModule,
    MatIcon,
    MatMiniFabButton,
    BadgeComponent,
    HeadingActionsPortalComponent,
    NotificationComponent,
    AccountStatusPipe,
  ],
  selector: 'accounts-overview',
  templateUrl: './accounts-overview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountsOverviewComponent {
  #dialogService = inject(MatDialog);
  #accountsStore = inject(AccountsStore);

  accounts = this.#accountsStore.accounts;
  isAccountsLoading = this.#accountsStore.isAccountsLoading;
  accountsError = this.#accountsStore.accountsError;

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
      .subscribe(() => this.#accountsStore.load());
  }

  refresh() {
    this.#accountsStore.load();
  }
}
