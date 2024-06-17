import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatMiniFabButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { RouterOutlet } from '@angular/router';
import { AccountsStore } from '../accounts.store';
import { AccountCardComponent } from './account-card/account-card.component';

@Component({
  standalone: true,
  imports: [RouterOutlet, MatIcon, MatMiniFabButton, AccountCardComponent],
  selector: 'finances-shell',
  templateUrl: './finances-shell.component.html',
  styleUrl: 'finances-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [AccountsStore],
})
export class FinancesShellComponent {
  #accountsStore = inject(AccountsStore);

  search = this.#accountsStore.search;
  accounts = this.#accountsStore.accounts;

  addAccount() {}
}
