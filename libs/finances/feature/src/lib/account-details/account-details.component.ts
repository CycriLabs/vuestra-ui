import { HttpParams } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButton, MatMiniFabButton } from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { AvatarComponent } from '@eam-js/components/avatar';
import { ResizeObserverDirective } from '@eam-js/components/resize-observer';
import { AccountBalancesApiService } from '@eam-js/finances/data-access';
import { AccountsStore } from '../accounts.store';
import { CreateReceiptTransactionDialogComponent } from '../create-receipt-transaction-dialog/create-receipt-transaction-dialog.component';
import { CreateTransactionDialogComponent } from '../create-transaction-dialog/create-transaction-dialog.component';
import { FinancesShellActionBarComponent } from '../finances-shell/finances-shell-action-bar.component';
import { DateRangeFilterComponent } from '../ui/date-range-filter/date-range-filter.component';
import { ChartComponent, ChartConfig, ChartData } from './chart.component';

@Component({
  imports: [
    ReactiveFormsModule,
    MatButton,
    MatMiniFabButton,
    MatCard,
    MatCardContent,
    MatDatepickerModule,
    MatFormFieldModule,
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
  providers: [provideNativeDateAdapter()],
})
export class AccountDetailsComponent {
  #dialogService = inject(MatDialog);
  #accountsStore = inject(AccountsStore);
  #service = inject(AccountBalancesApiService);

  entity = this.#accountsStore.selectedAccount;
  range = signal({
    start: new Date(2025, 0, 1, 0, 0, 0, 0),
    end: new Date(2025, 2, 31, 23, 59, 59, 999),
  });

  data = rxResource({
    request: () => ({
      id: this.entity()?.id,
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
  chartConfig = signal<ChartConfig>({
    type: 'line',
    showCrosshair: true,
    showXGrid: true,
    showYGrid: true,
    showXAxis: true,
    showYAxis: true,
    showXAxisTicks: true,
    showYAxisTicks: true,
  });

  chartData = computed<ChartData[]>(() => [
    {
      data: (this.data.value()?.data || []).map(d => ({
        x: new Date(d.issueDate).getTime(),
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

  setDateRange({ start, end }: { start: Date; end: Date }) {
    this.range.set({ start, end });
  }
}
