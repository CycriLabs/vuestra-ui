import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { AccessDto } from '@vuestra/access/api';
import { HasPermission } from '@vuestra/access/shared';
import { ChartComponent, ChartConfig, ChartData } from '@vuestra/charts';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Dialog } from '@vuestra/components/dialog';
import { EmptyState } from '@vuestra/components/empty-state';
import {
  FeatureShellActions,
  FeatureShellBadge,
  FeatureShellDescription,
  FeatureShellTitle,
} from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { PageEvent } from '@vuestra/components/paginator';
import { ResizeObserverDirective } from '@vuestra/components/resize-observer';
import { SidePanel, SidePanelHeadless } from '@vuestra/components/side-panel';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { ApiError } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { TranslocoDatePipe } from '@vuestra/core/l10n';
import { TransactionDto } from '@vuestra/finances/api';
import { AccountBalancesApiService } from '@vuestra/finances/data-access';
import {
  DateRange,
  DateRangeFilterComponent,
  TransactionList,
} from '@vuestra/finances/ui';
import { truthy } from '@vuestra/utilities/rxjs';
import { format, parseISO } from 'date-fns';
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
import { injectShareAccount } from '../../share-account';
import { TransactionDetailsComponent } from '../../transaction-details';
import { injectTransactionCategoryUpdate } from '../../transaction-category-update';
import { AccountInvestments } from './account-investments';
import { AccountSummary } from './account-summary';
import { injectAccountValuations } from './account-valuations.query';
import { AccountValuations } from './account-valuations';
import { AccountDetailsStore } from './account-details.store';

@Component({
  selector: 'account-details',
  imports: [
    NgTemplateOutlet,
    RouterLink,
    HasPermission,
    TranslocoDirective,
    ApiErrorBox,
    CardImports,
    ChartComponent,
    Button,
    EmptyState,
    FeatureShellActions,
    FeatureShellBadge,
    FeatureShellDescription,
    FeatureShellTitle,
    Icon,
    TranslocoDatePipe,
    SidePanel,
    SidePanelHeadless,
    ResizeObserverDirective,
    SkeletonComponent,
    DateRangeFilterComponent,
    TransactionDetailsComponent,
    TransactionList,
    AccountInvestments,
    AccountSummary,
    AccountValuations,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      @if (notFound()) {
        <span *vxShellTitle>{{ t('sec-account-details.not-found') }}</span>

        <vx-empty-state
          icon="wallet"
          [text]="t('sec-account-details.not-found-description')"
        >
          <a
            routerLink="/finances/accounts"
            slot="actions"
            variant="outline"
            vx-button
          >
            {{ t('sec-account-details.back') }}
          </a>
        </vx-empty-state>
      } @else if (entity(); as account) {
        <ng-container *vxShellActions>
          @if (canManage()) {
            <button variant="outline" vx-button (click)="share()">
              <vx-icon>group_add</vx-icon>
              {{ t('sec-account-details.share') }}
            </button>
          }
          @if (canEdit()) {
            <button vx-button (click)="addTransaction()">
              <vx-icon>add</vx-icon> {{ t('sec-transactions.add-transaction') }}
            </button>
            <button variant="outline" vx-button (click)="addTransfer()">
              <vx-icon>swap_horiz</vx-icon>
              {{ t('sec-transactions.add-transfer') }}
            </button>
            <button
              *hasPermission="'ai-nexus.receipts.parse'"
              variant="outline"
              vx-button
              (click)="addReceipt()"
            >
              <vx-icon>add</vx-icon> {{ t('sec-transactions.add-receipt') }}
            </button>
          }
          <button
            variant="outline"
            vx-button
            [attr.aria-label]="t('actions.refresh')"
            (click)="refresh()"
          >
            <vx-icon>refresh</vx-icon>
          </button>
        </ng-container>

        <span *vxShellTitle>{{ account.name }}</span>
        <span *vxShellBadge>{{ t('account-types.' + account.type) }}</span>
        <span *vxShellDescription>{{ description() }}</span>

        <account-summary
          class="mb-4"
          [account]="account"
          [valuations]="valuations()"
        />

        <vx-card class="mb-4">
          <vx-card-header class="flex-wrap">
            <vx-card-title>{{
              t('sec-account-details.balance')
            }}</vx-card-title>
            <vx-card-subtitle>
              {{ range().start | translocoDate: { dateStyle: 'medium' } }} –
              {{ range().end | translocoDate: { dateStyle: 'medium' } }}
            </vx-card-subtitle>
            <date-range-filter
              [end]="range().end"
              [start]="range().start"
              (dateRangeChanged)="setDateRange($event)"
            />
          </vx-card-header>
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
            } @else if (balancesError(); as error) {
              <ng-container
                [ngTemplateOutlet]="failed"
                [ngTemplateOutletContext]="{ $implicit: error }"
              />
            } @else {
              <vx-skeleton width="100%" [height]="chartHeight() + 'px'" />
            }
          </vx-card-content>
        </vx-card>

        @if (account.balanceType === 'INVESTMENT') {
          <account-investments
            class="mb-4 block"
            [account]="account"
            (changed)="onValuationsChanged()"
          />
        }
        <account-valuations
          class="mb-4 block"
          [account]="account"
          (changed)="onValuationsChanged()"
        />

        <vx-card>
          <vx-card-content class="flex flex-col">
            @if (transactionsError(); as error) {
              <ng-container
                [ngTemplateOutlet]="failed"
                [ngTemplateOutletContext]="{ $implicit: error }"
              />
            } @else {
              <transaction-list
                [canAdd]="canEdit()"
                [categories]="categoryUpdate.categories()"
                [loading]="transactionsLoading()"
                [pageIndex]="pageIndex()"
                [pageSize]="pageSize()"
                [selectedId]="selectedTransaction()?.id"
                [total]="totalCount()"
                [transactions]="transactions()"
                [updatingId]="categoryUpdate.updatingId()"
                [writableAccountIds]="writableIds()"
                (addTransaction)="addTransaction()"
                (changeCategory)="categoryUpdate.update($event)"
                (page)="onPage($event)"
                (selectTransaction)="selectTransaction($event)"
              />
            }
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
      } @else if (accountsQuery.error(); as error) {
        <ng-container
          [ngTemplateOutlet]="failed"
          [ngTemplateOutletContext]="{ $implicit: error }"
        />
      } @else {
        <div class="flex flex-col gap-4">
          <vx-skeleton height="120px" width="100%" />
          <vx-skeleton width="100%" [height]="chartHeight() + 'px'" />
        </div>
      }

      <ng-template #failed let-error>
        <div class="flex flex-col items-start gap-3">
          <vx-api-error-box class="w-full" [apiError]="error" />
          <button variant="outline" vx-button (click)="refresh()">
            <vx-icon>refresh</vx-icon> {{ t('sec-account-details.retry') }}
          </button>
        </div>
      </ng-template>
    </ng-container>
  `,
  providers: [AccountDetailsStore],
})
export class AccountDetails {
  private readonly dialogService = inject(Dialog);
  private readonly accountsStore = inject(AccountsStore);
  private readonly store = inject(AccountDetailsStore);
  private readonly service = inject(AccountBalancesApiService);
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);
  private readonly shareAccount = injectShareAccount();

  protected readonly accounts = this.accountsStore.entities;
  protected readonly entity = this.accountsStore.selectedEntity;
  protected readonly accountsQuery = this.accountsStore.accountsQuery;
  /**
   * Whether the account does not exist or is not shared with the user. The
   * list may still hold an account whose balances already answer 404.
   */
  protected readonly notFound = computed(
    () =>
      (this.accountsQuery.isSuccess() && !this.entity()) ||
      this.balancesError()?.status === 404
  );
  protected readonly canEdit = this.accountsStore.canEdit;
  protected readonly canManage = this.accountsStore.canManage;
  protected readonly writableIds = this.accountsStore.writableIds;
  protected readonly selectedAccountId = this.accountsStore.selectedEntityId;

  protected readonly totalCount = this.store.totalCount;
  protected readonly pageSize = this.store.pageSize;
  protected readonly pageIndex = this.store.pageIndex;
  protected readonly startDate = this.store.startDate;
  protected readonly endDate = this.store.endDate;
  protected readonly range = this.store.range;
  protected readonly transactions = this.store.entities;
  protected readonly transactionsError = this.store.transactions.error;
  protected readonly transactionsLoading = this.store.loading;
  protected readonly selectedTransaction = this.store.selectedEntity;
  protected readonly transactionUpdater = () => this.refresh();
  protected readonly categoryUpdate = injectTransactionCategoryUpdate();

  private readonly valuationsQuery = injectAccountValuations(() =>
    this.entity()
  );
  protected readonly valuations = computed(() =>
    this.entity() ? (this.valuationsQuery.data()?.data ?? []) : []
  );

  /** e.g. "Bank account at ING in EUR", from the fields the account has. */
  protected readonly description = computed(() => {
    const account = this.entity();
    if (!account) {
      return '';
    }
    const params = {
      type: this.transloco.translate('finances.account-types.' + account.type),
      institution: account.institution?.name,
      currency: account.currency,
    };
    return this.transloco.translate(
      account.institution
        ? 'finances.sec-account-details.description'
        : 'finances.sec-account-details.description-no-institution',
      params
    );
  });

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
        startDate: format(params.range.start, 'yyyy-MM-dd'),
        endDate: format(params.range.end, 'yyyy-MM-dd'),
      }),
  });

  /** Failed requests are mapped to an `ApiError` by the interceptor. */
  protected readonly balancesError = computed(
    () => this.data.error() as ApiError | undefined
  );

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
      // the text shade of primary reads as a line in both color schemes
      color: 'var(--primary-text)',
      area: 0.08,
      data: (this.data.value()?.data || []).map(d => ({
        x: parseISO(d.date).getTime(),
        y: d.value,
      })),
    },
  ]);

  /** Opens the dialog to change owner, visibility and entries. */
  share() {
    const account = this.entity();
    if (!account) {
      return;
    }

    this.shareAccount(account).subscribe(access => this.onShared(access));
  }

  private async onShared(access: AccessDto) {
    // without access any more, the data of the account would answer 404
    if (!access.myPermission) {
      await this.router.navigate(['/finances/accounts']);
    }
    this.accountsStore.reload();
  }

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
      .subscribe(() => this.refresh());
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

  /** Reloads the balances of the accounts as well. */
  refresh() {
    this.accountsStore.reload();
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
