import { HttpParams } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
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
import { map } from 'rxjs';
import { AccountsStore } from '../accounts.store';
import { CreateReceiptTransactionDialogComponent } from '../create-receipt-transaction-dialog/create-receipt-transaction-dialog.component';
import { CreateTransactionDialogComponent } from '../create-transaction-dialog/create-transaction-dialog.component';
import { FinancesShellActionBarComponent } from '../finances-shell/finances-shell-action-bar.component';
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

  start = new Date(Date.parse('2025-01-01'));
  end = new Date(Date.parse('2025-03-31'));

  entity = this.#accountsStore.selectedAccount;
  rangeFormGroup = new FormGroup({
    start: new FormControl<Date>(new Date(this.start.setHours(0, 0, 0, 0)), {
      nonNullable: true,
    }),
    end: new FormControl<Date>(new Date(this.end.setHours(23, 59, 59, 999)), {
      nonNullable: true,
    }),
  });
  range = toSignal(
    this.rangeFormGroup.valueChanges.pipe(
      map(() => this.rangeFormGroup.getRawValue())
    ),
    {
      initialValue: this.rangeFormGroup.getRawValue(),
    }
  );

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
}
