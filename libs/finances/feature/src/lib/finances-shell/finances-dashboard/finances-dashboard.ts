import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HasPermission } from '@vuestra/access/shared';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Dialog } from '@vuestra/components/dialog';
import { EmptyState } from '@vuestra/components/empty-state';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SidePanel, SidePanelHeadless } from '@vuestra/components/side-panel';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { format } from '@vuestra/core/time';
import { ChatResponseDto, TransactionDto } from '@vuestra/finances/api';
import { AccountingAiApiService } from '@vuestra/finances/data-access';
import { ReportSummary, TransactionList } from '@vuestra/finances/ui';
import { truthy } from '@vuestra/utilities/rxjs';
import { lastValueFrom } from 'rxjs';
import { AccountsStore } from '../../accounts.store';
import {
  CreateTransactionDialog,
  CreateTransactionDialogData,
} from '../../create-transaction-dialog';
import { injectTransactionCategoryUpdate } from '../../transaction-category-update';
import { TransactionDetailsComponent } from '../../transaction-details';
import { NetWorthChart } from '../reports-dashboard/net-worth-chart';
import {
  AI_COMMAND_SERVICE,
  AiCommandField,
  AiCommandService,
} from './ai-command-field';
import { DashboardBudget } from './dashboard-budget';
import { DashboardStore } from './dashboard-store';

const DATE_FORMAT = 'yyyy-MM-dd';

export class AiNexusCommandService implements AiCommandService {
  private readonly client = inject(AccountingAiApiService);

  async suggest(userMessage: string): Promise<ChatResponseDto> {
    const response = await lastValueFrom(
      this.client.chat({ userMessage, systemMessage: 'overwrite' })
    );
    return response;
  }
}

@Component({
  selector: 'finances-dashboard',
  imports: [
    HasPermission,
    RouterLink,
    Button,
    CardImports,
    EmptyState,
    FeatureShellActions,
    Icon,
    ApiErrorBox,
    SidePanel,
    SidePanelHeadless,
    SkeletonComponent,
    TranslocoDirective,
    ReportSummary,
    TransactionList,
    TransactionDetailsComponent,
    AiCommandField,
    DashboardBudget,
    NetWorthChart,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <ng-container *vxShellActions>
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('sec-dashboard.refresh')"
          (click)="store.reload()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
      </ng-container>

      <div class="flex flex-col gap-6">
        <ai-command-field
          *hasPermission="'ai-nexus.chat.create'"
          [placeholder]="t('ai.placeholder')"
        />

        <section class="flex flex-col gap-3">
          <header class="flex items-center gap-2">
            <h2 class="grow font-semibold">
              {{ t('sec-dashboard.this-month') }}
            </h2>
            <a
              routerLink="/finances/reports"
              size="sm"
              variant="link"
              vx-button
              [queryParams]="monthReportParams"
            >
              {{ t('sec-dashboard.view-report') }}
            </a>
          </header>
          @if (statementQuery.isError()) {
            <vx-api-error-box [query]="statementQuery" />
          } @else if (statementQuery.data(); as statement) {
            <report-summary [statement]="statement" />
          } @else {
            <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
              @for (i of [1, 2, 3, 4]; track i) {
                <vx-skeleton height="5rem" width="100%" />
              }
            </div>
          }
        </section>

        <div class="grid gap-3 lg:grid-cols-3">
          <vx-card class="lg:col-span-2">
            <vx-card-header>
              <vx-card-title>{{ t('sec-reports.net-worth') }}</vx-card-title>
              <vx-card-subtitle>
                {{ t('sec-reports.presets.last-12-months') }}
              </vx-card-subtitle>
            </vx-card-header>
            <vx-card-content>
              @if (netWorthQuery.isError()) {
                <vx-api-error-box [query]="netWorthQuery" />
              } @else if (netWorthQuery.data(); as netWorth) {
                <net-worth-chart [netWorth]="netWorth" />
              } @else {
                <vx-skeleton height="300px" width="100%" />
              }
            </vx-card-content>
          </vx-card>

          <vx-card>
            <vx-card-header>
              <vx-card-title>{{ t('budgets') }}</vx-card-title>
              <vx-card-subtitle>
                {{ t('sec-dashboard.this-month') }}
              </vx-card-subtitle>
              <a
                routerLink="/finances/budgets"
                size="sm"
                variant="link"
                vx-button
              >
                {{ t('sec-dashboard.view-budget') }}
              </a>
            </vx-card-header>
            <vx-card-content>
              @if (budgetQuery.isError()) {
                <vx-api-error-box [query]="budgetQuery" />
              } @else if (budgetQuery.data(); as budget) {
                @if (budget.actualSpending || budget.budgetedSpending) {
                  <dashboard-budget [budget]="budget" />
                } @else {
                  <vx-empty-state
                    icon="savings"
                    size="small"
                    [text]="t('sec-dashboard.no-budget-description')"
                    [title]="t('sec-dashboard.no-budget')"
                  >
                    <div slot="actions">
                      <a routerLink="/finances/budgets" vx-button>
                        {{ t('sec-budgets.plan-budget') }}
                      </a>
                    </div>
                  </vx-empty-state>
                }
              } @else {
                <vx-skeleton height="200px" width="100%" />
              }
            </vx-card-content>
          </vx-card>
        </div>

        <vx-card>
          <vx-card-header>
            <vx-card-title>
              {{ t('sec-dashboard.recent-transactions') }}
            </vx-card-title>
            <a
              routerLink="/finances/transactions"
              size="sm"
              variant="link"
              vx-button
            >
              {{ t('sec-dashboard.view-transactions') }}
            </a>
          </vx-card-header>
          <vx-card-content>
            @if (transactionsQuery.isError()) {
              <vx-api-error-box [query]="transactionsQuery" />
            } @else {
              <transaction-list
                [canAdd]="canAdd()"
                [categories]="categoryUpdate.categories()"
                [loading]="transactionsQuery.isLoading()"
                [pageIndex]="0"
                [pageSize]="transactions().length"
                [paginated]="false"
                [selectedId]="selectedTransaction()?.id"
                [total]="transactions().length"
                [transactions]="transactions()"
                [updatingId]="categoryUpdate.updatingId()"
                [writableAccountIds]="writableIds()"
                (addTransaction)="addTransaction()"
                (changeCategory)="categoryUpdate.update($event)"
                (selectTransaction)="selectTransaction($event)"
              />
            }
          </vx-card-content>
        </vx-card>
      </div>

      @defer (on immediate) {
        <vx-side-panel position="right" [opened]="selectedTransaction()">
          <ng-template vxHeadless>
            <transaction-details
              class="block"
              [accounts]="accounts()"
              [transaction]="selectedTransaction()!"
              (closePanel)="selectedId.set(null)"
            />
          </ng-template>
        </vx-side-panel>
      }
    </ng-container>
  `,
  providers: [
    DashboardStore,
    { provide: AI_COMMAND_SERVICE, useClass: AiNexusCommandService },
  ],
})
export class FinancesDashboard {
  private readonly dialogService = inject(Dialog);
  private readonly accountsStore = inject(AccountsStore);
  protected readonly store = inject(DashboardStore);

  protected readonly statementQuery = this.store.incomeStatementQuery;
  protected readonly netWorthQuery = this.store.netWorthQuery;
  protected readonly budgetQuery = this.store.budgetQuery;
  protected readonly transactionsQuery = this.store.recentTransactionsQuery;
  protected readonly categoryUpdate = injectTransactionCategoryUpdate();
  protected readonly accounts = this.accountsStore.entities;
  protected readonly writableIds = this.accountsStore.writableIds;
  /** Transactions can only be added to accounts the user may change. */
  protected readonly canAdd = computed(() => this.writableIds().size > 0);

  /** Opens the reports for the current month. */
  protected readonly monthReportParams = {
    from: format(this.store.monthPeriod.start, DATE_FORMAT),
    to: format(this.store.monthPeriod.end, DATE_FORMAT),
  };

  protected readonly transactions = computed(
    () => this.transactionsQuery.data()?.data ?? []
  );
  protected readonly selectedId = signal<string | null>(null);
  protected readonly selectedTransaction = computed(
    () =>
      this.transactions().find(
        transaction => transaction.id === this.selectedId()
      ) ?? null
  );

  selectTransaction(transaction: TransactionDto) {
    this.selectedId.update(current =>
      current !== transaction.id ? transaction.id : null
    );
  }

  addTransaction() {
    this.dialogService
      .open<boolean, CreateTransactionDialogData>(CreateTransactionDialog)
      .closed.pipe(truthy())
      .subscribe(() => {
        this.accountsStore.reload();
        this.store.reload();
      });
  }
}
