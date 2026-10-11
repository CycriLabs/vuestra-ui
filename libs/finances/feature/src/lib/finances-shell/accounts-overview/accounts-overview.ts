import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { Dialog } from '@eam-js/components/dialog';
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
      <vx-heading-actions-portal id="finances-shell-actions__portal">
        <button vx-button (click)="addAccount()">
          <vx-icon>add</vx-icon> {{ t('sec-accounts.add-account') }}
        </button>

        <button vx-button (click)="refresh()">
          <vx-icon>refresh</vx-icon>
        </button>
      </vx-heading-actions-portal>

      @if (accountsQuery.isLoading()) {
        <div class="flex flex-wrap gap-2">
          @for (i of 6 | repeat; track i) {
            <account-card-skeleton class="col-3 grow p-0" />
          }
        </div>
      } @else if (accountsQuery.isError()) {
        <vx-api-error-box [query]="accountsQuery" />
      } @else {
        <div class="flex flex-wrap gap-2">
          @for (account of accounts(); track account.id) {
            <account-card class="col-3 grow p-0" [account]="account" />
          } @empty {
            <vx-empty-state
              icon="wallet"
              [text]="t('sec-settings.no-accounts-description')"
              [title]="t('sec-settings.no-accounts')"
            >
              <div class="flex gap-2" slot="actions">
                <button vx-button (click)="addAccount()">
                  <vx-icon>add</vx-icon>
                  {{ t('sec-settings.add-account') }}
                </button>
              </div>
            </vx-empty-state>
          }
        </div>
      }
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountsOverview {
  private readonly dialogService = inject(Dialog);
  private readonly accountsStore = inject(AccountsStore);

  protected readonly accountsQuery = this.accountsStore.accountsQuery;
  protected readonly accounts = this.accountsStore.entities;

  addAccount() {
    this.dialogService
      .open<boolean>(CreateAccountDialog)
      .closed.pipe(truthy())
      .subscribe(() => this.accountsStore.reload());
  }

  refresh() {
    this.accountsStore.reload();
  }
}
