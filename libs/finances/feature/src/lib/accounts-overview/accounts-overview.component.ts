import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AccountsStore } from '../accounts.store';

@Component({
  standalone: true,
  imports: [],
  selector: 'accounts-overview',
  templateUrl: './accounts-overview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountsOverviewComponent {
  #accountsStore = inject(AccountsStore);

  search = this.#accountsStore.search;
  accounts = this.#accountsStore.accounts;

  //loading = this.#accountsStore.loading;
  //error = this.#accountsStore.error;
}
