import { inject, Injectable } from '@angular/core';
import { injectQuery, QueryClient } from '@vuestra/core/http';
import { format } from '@vuestra/core/time';
import { ReportParams } from '@vuestra/finances/api';
import {
  BUDGETS_KEYS,
  BudgetsApiService,
  REPORTS_KEYS,
  ReportsApiService,
  TRANSACTIONS_KEYS,
  TransactionsApiService,
} from '@vuestra/finances/data-access';
import { lastValueFrom } from 'rxjs';
import {
  netWorthInterval,
  presetPeriod,
  ReportPeriod,
} from '../reports-dashboard/report-period';

const DATE_FORMAT = 'yyyy-MM-dd';
const MONTH_FORMAT = 'yyyy-MM';
const RECENT_TRANSACTIONS = 5;

function reportParams({ start, end }: ReportPeriod): ReportParams {
  return {
    startDate: format(start, DATE_FORMAT),
    endDate: format(end, DATE_FORMAT),
  };
}

/**
 * Figures of the dashboard: income and expenses of the current month, the
 * net worth over the last 12 months, the budget of the current month and
 * the latest transactions.
 */
@Injectable()
export class DashboardStore {
  private readonly queryClient = inject(QueryClient);
  private readonly reportsService = inject(ReportsApiService);
  private readonly budgetsService = inject(BudgetsApiService);
  private readonly transactionsService = inject(TransactionsApiService);

  private readonly today = new Date();
  /** Month of the budget, formatted as `YYYY-MM`. */
  private readonly month = format(this.today, MONTH_FORMAT);
  readonly monthPeriod = presetPeriod('this-month', this.today);
  private readonly statementParams = reportParams(this.monthPeriod);
  private readonly netWorthPeriod = presetPeriod('last-12-months', this.today);
  private readonly netWorthParams: ReportParams = {
    ...reportParams(this.netWorthPeriod),
    interval: netWorthInterval(this.netWorthPeriod),
  };

  readonly incomeStatementQuery = injectQuery(() => ({
    queryKey: REPORTS_KEYS.incomeStatement(this.statementParams),
    queryFn: () =>
      lastValueFrom(
        this.reportsService.readIncomeStatement(this.statementParams)
      ),
  }));
  readonly netWorthQuery = injectQuery(() => ({
    queryKey: REPORTS_KEYS.netWorth(this.netWorthParams),
    queryFn: () =>
      lastValueFrom(this.reportsService.readNetWorth(this.netWorthParams)),
  }));
  readonly budgetQuery = injectQuery(() => ({
    queryKey: BUDGETS_KEYS.month(this.month),
    queryFn: () => lastValueFrom(this.budgetsService.readOne(this.month)),
  }));
  readonly recentTransactionsQuery = injectQuery(() => ({
    queryKey: TRANSACTIONS_KEYS.recent(RECENT_TRANSACTIONS),
    queryFn: () =>
      lastValueFrom(
        this.transactionsService.read({
          $top: RECENT_TRANSACTIONS,
          $sort: ['issueDate,desc'],
        })
      ),
  }));

  reload() {
    [REPORTS_KEYS.all(), BUDGETS_KEYS.all(), TRANSACTIONS_KEYS.all()].forEach(
      queryKey => this.queryClient.invalidateQueries({ queryKey })
    );
  }
}
