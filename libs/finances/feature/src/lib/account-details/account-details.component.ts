import { HttpParams } from '@angular/common/http';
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
import { PageEvent } from '@angular/material/paginator';
import { ChartComponent, ChartConfig, ChartData } from '@eam-js/charts';
import { AvatarComponent } from '@eam-js/components/avatar';
import { ResizeObserverDirective } from '@eam-js/components/resize-observer';
import { AccountBalancesApiService } from '@eam-js/finances/data-access';
import { truthy } from '@eam-js/utilities/rxjs';
import { AccountsStore } from '../accounts.store';
import { CreateReceiptTransactionDialogComponent } from '../create-receipt-transaction-dialog/create-receipt-transaction-dialog.component';
import {
  CreateTransactionDialogComponent,
  CreateTransactionDialogData,
} from '../create-transaction-dialog/create-transaction-dialog.component';
import { FinancesShellActionBarComponent } from '../finances-shell/finances-shell-action-bar.component';
import { DateRangeFilterComponent } from '../ui/date-range-filter/date-range-filter.component';
import { TransactionListComponent } from '../ui/transaction-list/transaction-list.component';
import { AccountDetailsStore } from './account-details.store';

@Component({
  imports: [
    MatButton,
    MatMiniFabButton,
    MatCard,
    MatCardContent,
    MatIcon,
    AvatarComponent,
    ChartComponent,
    FinancesShellActionBarComponent,
    ResizeObserverDirective,
    DateRangeFilterComponent,
    TransactionListComponent,
  ],
  selector: 'account-details',
  templateUrl: './account-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [AccountDetailsStore],
})
export class AccountDetailsComponent {
  #dialogService = inject(MatDialog);
  #accountsStore = inject(AccountsStore);
  #store = inject(AccountDetailsStore);
  #service = inject(AccountBalancesApiService);

  entity = this.#accountsStore.selectedAccount;
  selectedAccountId = this.#accountsStore.selectedEntityId;

  totalCount = this.#store.totalCount;
  startDate = this.#store.range.start;
  endDate = this.#store.range.end;
  transactions = this.#store.entities;
  range = this.#store.range;

  data = rxResource({
    request: () => ({
      id: this.selectedAccountId(),
      range: this.range(),
    }),
    loader: ({ request }) =>
      this.#service.read(
        request.id!,
        new HttpParams({
          fromObject: {
            startDate: request.range.start.toISOString().slice(0, -1),
            endDate: request.range.end.toISOString().slice(0, -1),
          },
        })
      ),
  });

  chartWidth = signal<number>(800);
  chartHeight = signal<number>(300);
  chartConfig = signal<ChartConfig>({
    type: 'line',
  });

  chartData = computed<ChartData[]>(() => [
    {
      data: (this.data.value()?.data || []).map(d => ({
        x: new Date(d.date).getTime(),
        y: d.value,
      })),
    },
  ]);

  addTransaction() {
    this.#dialogService
      .open<
        CreateTransactionDialogComponent,
        CreateTransactionDialogData,
        boolean
      >(CreateTransactionDialogComponent, {
        width: '500px',
        disableClose: true,
        data: { entity: this.entity() },
      })
      .afterClosed()
      .pipe(truthy())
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
    this.#store.load(this.#store.criteria());
    this.data.reload();
  }

  setDateRange($event: { start: Date; end: Date }) {
    this.#store.setRange($event.start, $event.end);
  }

  selectPage($event: PageEvent) {
    // this.#store.load({
    //   $top: $event.pageSize,
    //   $skip: $event.pageIndex * $event.pageSize,
    // });
  }
}
