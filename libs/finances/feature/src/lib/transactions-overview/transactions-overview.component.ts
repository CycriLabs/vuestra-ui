import { CurrencyPipe, DatePipe, UpperCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { AvatarComponent } from '@eam-js/components/avatar';
import { TransactionsStore } from './transactions.store';

@Component({
  standalone: true,
  imports: [
    UpperCasePipe,
    CurrencyPipe,
    DatePipe,
    MatButton,
    MatIconButton,
    MatCard,
    MatCardContent,
    MatIcon,
    AvatarComponent,
  ],
  selector: 'transactions-overview',
  templateUrl: './transactions-overview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [TransactionsStore],
})
export class TransactionsOverviewComponent {
  #store = inject(TransactionsStore);

  totalCount = this.#store.totalCount;
  transactions = this.#store.entities;
}
