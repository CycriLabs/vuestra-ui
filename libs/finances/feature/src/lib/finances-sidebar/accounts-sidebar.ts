import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIconButton, MatMiniFabButton } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { Router } from '@angular/router';
import { NotificationComponent } from '@eam-js/components/notification';
import { RepeatPipe } from '@eam-js/components/repeat';
import { TranslocoPipe } from '@eam-js/core/i18n';
import { AccountCardMini, AccountCardMiniSkeleton } from '@eam-js/finances/ui';
import { truthy } from '@eam-js/utilities/rxjs';
import { AccountsStore } from '../accounts.store';
import { CreateAccountDialog } from '../create-account-dialog';

@Component({
  imports: [
    TranslocoPipe,
    MatDialogModule,
    MatIcon,
    MatIconButton,
    MatMiniFabButton,
    NotificationComponent,
    RepeatPipe,
    AccountCardMini,
    AccountCardMiniSkeleton,
  ],
  selector: 'accounts-sidebar',
  template: `
    <div class="d-flex align-items-center gap-2 mb-2">
      <h3 class="m-0">{{ 'finances.portfolio' | transloco }}</h3>

      <div class="flex-grow-1"></div>

      <button mat-icon-button (click)="settings()">
        <mat-icon>settings</mat-icon>
      </button>
      <button mat-mini-fab (click)="refresh()">
        <mat-icon>refresh</mat-icon>
      </button>
      <button mat-mini-fab (click)="addAccount()">
        <mat-icon>add</mat-icon>
      </button>
    </div>

    <div class="d-flex flex-column gap-2">
      @if (isAccountsLoading()) {
        @for (i of 6 | repeat; track i) {
          <account-card-mini-skeleton />
        }
      } @else if (accountsError()) {
        <eamx-notification type="error">
          {{ accountsError() }}
        </eamx-notification>
      } @else {
        @for (account of accounts(); track account.id) {
          <account-card-mini [account]="account" />
        }
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountsSidebar {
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
      .open<CreateAccountDialog, void, boolean>(CreateAccountDialog)
      .afterClosed()
      .pipe(truthy())
      .subscribe(() => this.store.reload());
  }

  settings() {
    this.router.navigate(['finances', 'settings']);
  }
}
