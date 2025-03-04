import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatButton, MatMiniFabButton } from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { AvatarComponent } from '@eam-js/components/avatar';
import { AccountBalancesApiService } from '@eam-js/finances/data-access';
import { AccountsStore } from '../accounts.store';
import { CreateReceiptTransactionDialogComponent } from '../create-receipt-transaction-dialog/create-receipt-transaction-dialog.component';
import { CreateTransactionDialogComponent } from '../create-transaction-dialog/create-transaction-dialog.component';
import { ChartComponent, ChartConfig, ChartData } from './chart.component';

@Component({
  imports: [
    MatButton,
    MatMiniFabButton,
    MatCard,
    MatCardContent,
    MatIcon,
    AvatarComponent,
    ChartComponent,
  ],
  selector: 'account-details',
  templateUrl: './account-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountDetailsComponent {
  #dialogService = inject(MatDialog);
  #accountsStore = inject(AccountsStore);
  #service = inject(AccountBalancesApiService);

  data = rxResource({
    request: () => ({ id: this.entity()?.id }),
    loader: ({ request }) => this.#service.read(request.id!, {}),
  });

  entity = this.#accountsStore.selectedAccount;

  chartConfig = signal<ChartConfig>({
    type: 'line',
  });

  chartData = computed<ChartData[]>(() => [
    {
      data: (this.data.value()?.data || []).map(d => ({
        x: new Date(d.created).getTime(),
        y: d.balance,
        id: d.id,
      })),
    },
  ]);

  addTransaction() {
    this.#dialogService
      .open<CreateTransactionDialogComponent>(
        CreateTransactionDialogComponent,
        {
          width: '500px',
          disableClose: true,
        }
      )
      .afterClosed()
      .subscribe(() => this.data.reload());
  }

  addReceipt() {
    this.#dialogService
      .open<CreateReceiptTransactionDialogComponent>(
        CreateReceiptTransactionDialogComponent,
        {
          width: '500px',
          disableClose: true,
        }
      )
      .afterClosed()
      .subscribe(() => this.data.reload());
  }

  refresh() {
    this.data.reload();
  }
}
