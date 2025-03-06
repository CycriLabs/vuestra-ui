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
  ],
  selector: 'account-details',
  templateUrl: './account-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountDetailsComponent {
  #dialogService = inject(MatDialog);
  #accountsStore = inject(AccountsStore);
  #service = inject(AccountBalancesApiService);

  entity = this.#accountsStore.selectedAccount;
  selectedAccountId = this.#accountsStore.selectedEntityId;
  range = signal({
    start: new Date(2025, 0, 1, 0, 0, 0, 0),
    end: new Date(2025, 2, 31, 23, 59, 59, 999),
  });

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
    this.data.reload();
  }

  setDateRange({ start, end }: { start: Date; end: Date }) {
    this.range.set({ start, end });
  }
}
