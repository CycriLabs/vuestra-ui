import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AccountsStore } from '../accounts.store';

@Component({
  imports: [],
  selector: 'accounts-overview',
  templateUrl: './accounts-overview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountsOverviewComponent {
  #accountsStore = inject(AccountsStore);

  accounts = this.#accountsStore.accounts;

  //loading = this.#accountsStore.loading;
  //error = this.#accountsStore.error;
}
