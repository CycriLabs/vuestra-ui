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
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { ResizeObserverDirective } from '@eam-js/components/resize-observer';
import { SidePanelComponent } from '@eam-js/components/side-panel';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { TransactionDto } from '@eam-js/finances/api';
import { AccountBalancesApiService } from '@eam-js/finances/data-access';
import {
  AccountCardMini,
  AccountCardMiniSkeleton,
  DateRangeFilterComponent,
  TransactionList,
} from '@eam-js/finances/ui';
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
  selector: 'account-details',
  imports: [
    TranslocoDirective,
    MatButton,
    MatCard,
    MatCardContent,
    MatDialogModule,
    MatIcon,
    MatMiniFabButton,
    ChartComponent,
    HeadingActionsPortalComponent,
    SidePanelComponent,
    ResizeObserverDirective,
    DateRangeFilterComponent,
    TransactionDetailsComponent,
    TransactionList,
    AccountCardMini,
    AccountCardMiniSkeleton,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <eamx-heading-actions-portal id="finances-shell-actions__portal">
        <button mat-flat-button (click)="addTransaction()">
          <mat-icon>add</mat-icon> {{ t('sec-transactions.add-transaction') }}
        </button>
        <button mat-flat-button (click)="addReceipt()">
          <mat-icon>add</mat-icon> {{ t('sec-transactions.add-receipt') }}
        </button>
        <button mat-mini-fab (click)="refresh()">
          <mat-icon>refresh</mat-icon>
        </button>
      </eamx-heading-actions-portal>

      <div class="d-flex mb-3 gap-2">
        <div [style.width.px]="300">
          @if (accountsLoading()) {
            <account-card-mini-skeleton />
          } @else if (entity()) {
            <account-card-mini [account]="entity()!" />
          }
        </div>

        <div class="flex-grow-1"></div>

        <date-range-filter
          [end]="range().end"
          [start]="range().start"
          (dateRangeChanged)="setDateRange($event)"
        />
      </div>

      <mat-card appearance="outlined" class="mb-3">
        <mat-card-content class="d-flex flex-column">
          <eamc-chart
            eamxResizeObserver
            [config]="chartConfig()"
            [data]="chartData()"
            [height]="chartHeight()"
            [width]="chartWidth()"
            (widthChanged)="chartWidth.set($event)"
          />
        </mat-card-content>
      </mat-card>

      <mat-card appearance="outlined">
        <mat-card-content class="d-flex flex-column">
          <transaction-list
            [loading]="transactionsLoading()"
            [pageIndex]="pageIndex()"
            [pageSize]="pageSize()"
            [total]="totalCount()"
            [transactions]="transactions()"
            (page)="onPage($event)"
            (selectTransaction)="selectTransaction($event)"
          />
        </mat-card-content>
      </mat-card>

      @defer (when selectedTransaction(); prefetch on idle) {
        <eamx-side-panel position="right" [opened]="selectedTransaction()">
          <!-- TODO: 
          this is a workaround; removing the @if causes an error on
          close because the null value of the transaction is propagated to the
          transaction-details component faster than the side-panel is closed 
          -->
          @if (selectedTransaction()) {
            <transaction-details
              class="d-block"
              [accounts]="accounts()"
              [transaction]="selectedTransaction()!"
              [transactionUpdate]="transactionUpdater"
              (closePanel)="deselectTransaction()"
            />
          }
        </eamx-side-panel>
      }
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [AccountDetailsStore],
})
export class AccountDetails {
  private readonly dialogService = inject(MatDialog);
  private readonly accountsStore = inject(AccountsStore);
  private readonly store = inject(AccountDetailsStore);
  private readonly service = inject(AccountBalancesApiService);

  protected readonly accounts = this.accountsStore.entities;
  protected readonly entity = this.accountsStore.selectedEntity;
  protected readonly selectedAccountId = this.accountsStore.selectedEntityId;
  protected readonly accountsLoading = this.accountsStore.loading;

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

  readonly chartWidth = signal<number>(800);
  readonly chartHeight = signal<number>(300);
  readonly chartConfig = signal<ChartConfig>({
    type: 'line',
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
