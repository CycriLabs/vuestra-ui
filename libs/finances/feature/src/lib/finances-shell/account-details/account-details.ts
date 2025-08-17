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
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { PageEvent } from '@angular/material/paginator';
import { ChartComponent, ChartConfig, ChartData } from '@eam-js/charts';
import { AvatarComponent } from '@eam-js/components/avatar';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { ResizeObserverDirective } from '@eam-js/components/resize-observer';
import { SidePanelComponent } from '@eam-js/components/side-panel';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { TransactionDto } from '@eam-js/finances/api';
import { AccountBalancesApiService } from '@eam-js/finances/data-access';
import { DateRangeFilterComponent, TransactionList } from '@eam-js/finances/ui';
import { truthy } from '@eam-js/utilities/rxjs';
import { AccountsStore } from '../../accounts.store';
import {
  CreateReceiptTransactionDialog,
  CreateReceiptTransactionDialogData,
} from '../../create-receipt-transaction-dialog';
import {
  CreateTransactionDialog,
  CreateTransactionDialogData,
} from '../../create-transaction-dialog';
import { TransactionDetailsComponent } from '../../transaction-details';
import { AccountDetailsStore } from './account-details.store';

@Component({
  imports: [
    TranslocoDirective,
    MatButton,
    MatCard,
    MatCardContent,
    MatDialogModule,
    MatIcon,
    MatMiniFabButton,
    AvatarComponent,
    ChartComponent,
    HeadingActionsPortalComponent,
    SidePanelComponent,
    ResizeObserverDirective,
    DateRangeFilterComponent,
    TransactionDetailsComponent,
    TransactionList,
  ],
  templateUrl: './account-details.html',
  selector: 'account-details',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [AccountDetailsStore],
})
export class AccountDetails {
  private readonly dialogService = inject(MatDialog);
  private readonly accountsStore = inject(AccountsStore);
  private readonly store = inject(AccountDetailsStore);
  private readonly service = inject(AccountBalancesApiService);

  protected readonly entity = this.accountsStore.selectedEntity;
  protected readonly selectedAccountId = this.accountsStore.selectedEntityId;
  protected readonly accounts = this.accountsStore.entities;

  protected readonly totalCount = this.store.totalCount;
  protected readonly pageSize = this.store.pageSize;
  protected readonly pageIndex = this.store.pageIndex;
  protected readonly startDate = this.store.startDate;
  protected readonly endDate = this.store.endDate;
  protected readonly range = this.store.range;
  protected readonly transactions = this.store.entities;
  protected readonly transactionsLoading = this.store.loading;
  protected readonly selectedTransaction = this.store.selectedEntity;
  protected readonly transactionUpdater = () => this.store.reload();

  data = rxResource({
    params: () =>
      this.selectedAccountId()
        ? {
            id: this.selectedAccountId(),
            range: this.range(),
          }
        : undefined,
    stream: ({ params }) =>
      this.service.read(
        params.id,
        new HttpParams({
          fromObject: {
            startDate: params.range.start.toISOString().slice(0, -1),
            endDate: params.range.end.toISOString().slice(0, -1),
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
    this.dialogService
      .open<CreateTransactionDialog, CreateTransactionDialogData, boolean>(
        CreateTransactionDialog,
        {
          data: { entity: this.entity() },
        }
      )
      .afterClosed()
      .pipe(truthy())
      .subscribe(() => this.refresh());
  }

  addReceipt() {
    this.dialogService
      .open<
        CreateReceiptTransactionDialog,
        CreateReceiptTransactionDialogData,
        boolean
      >(CreateReceiptTransactionDialog, {
        data: { entity: this.entity() },
      })
      .afterClosed()
      .pipe(truthy())
      .subscribe(() => this.refresh());
  }

  refresh() {
    this.store.reload();
    this.data.reload();
  }

  setDateRange($event: { start: Date; end: Date }) {
    this.store.setDateRange($event.start, $event.end);
  }

  onPage($event: PageEvent) {
    this.store.setPage($event);
  }

  selectTransaction(transaction: TransactionDto) {
    this.store.selectEntity(transaction);
  }

  deselectTransaction() {
    this.store.deselectEntity();
  }
}
