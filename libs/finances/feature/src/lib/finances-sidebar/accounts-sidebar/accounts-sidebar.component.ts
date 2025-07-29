import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIconButton, MatMiniFabButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { Router } from '@angular/router';
import { NotificationComponent } from '@eam-js/components/notification';
import { TranslocoPipe } from '@eam-js/core/i18n';
import { truthy } from '@eam-js/utilities/rxjs';
import { AccountsStore } from '../../accounts.store';
import { CreateAccountDialogComponent } from '../../create-account-dialog/create-account-dialog.component';
import { AccountCardSkeletonComponent } from './account-card/account-card-skeleton';
import { AccountCardComponent } from './account-card/account-card.component';

@Component({
  imports: [
    TranslocoPipe,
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
  private readonly router = inject(Router);
  private readonly dialogService = inject(MatDialog);
  private readonly store = inject(AccountsStore);

  protected readonly accounts = this.store.entities;
  protected readonly accountsError = this.store.error;
  protected readonly isAccountsLoading = this.store.accounts.isLoading;

  refresh() {
    this.store.reload();
  }

  addAccount() {
    this.dialogService
      .open<CreateAccountDialogComponent, void, boolean>(
        CreateAccountDialogComponent,
        {
          width: '500px',
          disableClose: true,
        }
      )
      .afterClosed()
      .pipe(truthy())
      .subscribe(() => this.store.reload());
  }

  settings() {
    this.router.navigate(['finances', 'settings']);
  }
}
