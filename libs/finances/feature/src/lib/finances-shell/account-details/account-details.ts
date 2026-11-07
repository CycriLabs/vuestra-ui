import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ChartComponent, ChartConfig, ChartData } from '@vuestra/charts';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Dialog } from '@vuestra/components/dialog';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { PageEvent } from '@vuestra/components/paginator';
import { ResizeObserverDirective } from '@vuestra/components/resize-observer';
import { SidePanel, SidePanelHeadless } from '@vuestra/components/side-panel';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TransactionDto } from '@vuestra/finances/api';
import { AccountBalancesApiService } from '@vuestra/finances/data-access';
import {
  AccountCardMini,
  AccountCardMiniSkeleton,
  DateRange,
  DateRangeFilterComponent,
  TransactionList,
} from '@vuestra/finances/ui';
import { truthy } from '@vuestra/utilities/rxjs';
import { AccountsStore } from '../../accounts.store';
import {
  CreateReceiptTransactionDialog,
  CreateReceiptTransactionDialogData,
} from '../../create-receipt-transaction-dialog';
import {
  CreateTransactionDialog,
  CreateTransactionDialogData,
} from '../../create-transaction-dialog';
import {
  CreateTransferDialog,
  CreateTransferDialogData,
} from '../../create-transfer-dialog';
import { TransactionDetailsComponent } from '../../transaction-details';
import { injectTransactionCategoryUpdate } from '../../transaction-category-update';
import { AccountInvestments } from './account-investments';
import { AccountValuations } from './account-valuations';
import { AccountDetailsStore } from './account-details.store';

@Component({
  selector: 'account-details',
  imports: [
    TranslocoDirective,
    CardImports,
    ChartComponent,
    Button,
    FeatureShellActions,
    Icon,
    SidePanel,
    SidePanelHeadless,
    ResizeObserverDirective,
    DateRangeFilterComponent,
    TransactionDetailsComponent,
    TransactionList,
    AccountCardMini,
    AccountCardMiniSkeleton,
    AccountInvestments,
    AccountValuations,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <ng-container *vxShellActions>
        <button vx-button (click)="addTransaction()">
          <vx-icon>add</vx-icon> {{ t('sec-transactions.add-transaction') }}
        </button>
        <button variant="outline" vx-button (click)="addTransfer()">
          <vx-icon>swap_horiz</vx-icon>
          {{ t('sec-transactions.add-transfer') }}
        </button>
        <button variant="outline" vx-button (click)="addReceipt()">
          <vx-icon>add</vx-icon> {{ t('sec-transactions.add-receipt') }}
        </button>
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('actions.refresh')"
          (click)="refresh()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
      </ng-container>

      <div class="mb-3 flex gap-2">
        <div [style.width.px]="300">
          @if (accountsQuery.isLoading()) {
            <account-card-mini-skeleton />
          } @else if (entity()) {
            <account-card-mini [account]="entity()!" />
          }
        </div>

        <div class="grow"></div>

        <date-range-filter
          [end]="range().end"
          [start]="range().start"
          (dateRangeChanged)="setDateRange($event)"
        />
      </div>

      <vx-card class="mb-3">
        <vx-card-content class="flex flex-col">
          @if (data.hasValue()) {
            <vc-chart
              vxResizeObserver
              [config]="chartConfig()"
              [data]="chartData()"
              [height]="chartHeight()"
              [width]="chartWidth()"
              (widthChanged)="chartWidth.set($event)"
            />
          }
        </vx-card-content>
      </vx-card>

      @if (entity(); as account) {
        @if (account.balanceType === 'INVESTMENT') {
          <account-investments
            class="mb-3 block"
            [account]="account"
            (changed)="onValuationsChanged()"
          />
        }
        <account-valuations
          class="mb-3 block"
          [account]="account"
          (changed)="onValuationsChanged()"
        />
      }

      <vx-card>
        <vx-card-content class="flex flex-col">
          <transaction-list
            [categories]="categoryUpdate.categories()"
            [loading]="transactionsLoading()"
            [pageIndex]="pageIndex()"
            [pageSize]="pageSize()"
            [selectedId]="selectedTransaction()?.id"
            [total]="totalCount()"
            [transactions]="transactions()"
            [updatingId]="categoryUpdate.updatingId()"
            (addTransaction)="addTransaction()"
            (changeCategory)="categoryUpdate.update($event)"
            (page)="onPage($event)"
            (selectTransaction)="selectTransaction($event)"
          />
        </vx-card-content>
      </vx-card>

      @defer (on immediate) {
        <vx-side-panel position="right" [opened]="selectedTransaction()">
          <ng-template vxHeadless>
            <transaction-details
              class="block"
              [accounts]="accounts()"
              [transaction]="selectedTransaction()!"
              [transactionUpdate]="transactionUpdater"
              (closePanel)="deselectTransaction()"
            />
          </ng-template>
        </vx-side-panel>
      }
    </ng-container>
  `,
  providers: [AccountDetailsStore],
})
export class AccountDetails {
  private readonly dialogService = inject(Dialog);
  private readonly accountsStore = inject(AccountsStore);
  private readonly store = inject(AccountDetailsStore);
  private readonly service = inject(AccountBalancesApiService);

  protected readonly accountsQuery = this.accountsStore.accountsQuery;
  protected readonly accounts = this.accountsStore.entities;
  protected readonly entity = this.accountsStore.selectedEntity;
  protected readonly selectedAccountId = this.accountsStore.selectedEntityId;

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
  protected readonly categoryUpdate = injectTransactionCategoryUpdate();

  protected readonly data = rxResource({
    params: () =>
      this.selectedAccountId()
        ? {
            id: this.selectedAccountId(),
            range: this.range(),
          }
        : undefined,
    stream: ({ params }) =>
      this.service.read(params.id!, {
        startDate: params.range.start.toISOString().slice(0, -1),
        endDate: params.range.end.toISOString().slice(0, -1),
      }),
  });

  readonly chartWidth = signal<number>(800);
  readonly chartHeight = signal<number>(300);
  readonly chartConfig = signal<ChartConfig>({
    type: 'line',
    xAxisFormat: { month: 'short', day: 'numeric' },
    tooltipFormat: { dateStyle: 'medium' },
    padding: { top: 20, right: 20, bottom: 20, left: 80 },
  });

  readonly chartData = computed<ChartData[]>(() => [
    {
      data: (this.data.value()?.data || []).map(d => ({
        x: new Date(d.date).getTime(),
        y: d.value,
      })),
    },
  ]);

  addTransaction() {
    this.dialogService
      .open<boolean, CreateTransactionDialogData>(CreateTransactionDialog, {
        data: { entity: this.entity() },
      })
      .closed.pipe(truthy())
      .subscribe(() => this.refresh());
  }

  addTransfer() {
    this.dialogService
      .open<boolean, CreateTransferDialogData>(CreateTransferDialog, {
        data: { from: this.entity() },
      })
      .closed.pipe(truthy())
      .subscribe(() => {
        // both balances change
        this.accountsStore.reload();
        this.refresh();
      });
  }

  addReceipt() {
    this.dialogService
      .open<boolean, CreateReceiptTransactionDialogData>(
        CreateReceiptTransactionDialog,
        {
          data: { entity: this.entity() },
        }
      )
      .closed.pipe(truthy())
      .subscribe(() => this.refresh());
  }

  onValuationsChanged() {
    this.accountsStore.reload();
    this.data.reload();
  }

  refresh() {
    this.store.reload();
    this.data.reload();
  }

  setDateRange($event: DateRange) {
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
