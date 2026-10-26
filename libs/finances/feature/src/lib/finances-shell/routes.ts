import { AccountDetails } from './account-details';
import { AccountsOverview } from './accounts-overview';
import { BudgetsDashboard } from './budgets-dashboard';
import { DividendsDashboard } from './dividends-dashboard';
import { EarningsDashboard } from './earnings-dashboard';
import { FinancesDashboard } from './finances-dashboard';
import { ReportsDashboard } from './reports-dashboard';
import { TransactionsOverview } from './transactions-overview';
import { WatchlistOverview } from './watchlist-overview';

const PATH_PARAM_ACCOUNT_ID = 'accountId';

export const routes = [
  {
    path: 'dashboard',
    component: FinancesDashboard,
    title: 'finances.dashboard',
  },
  {
    path: 'accounts',
    component: AccountsOverview,
    title: 'finances.accounts',
  },
  {
    path: `accounts/:${PATH_PARAM_ACCOUNT_ID}`,
    component: AccountDetails,
    title: 'finances.account',
  },
  {
    path: 'transactions',
    component: TransactionsOverview,
    title: 'finances.transactions',
  },
  {
    path: 'budgets',
    component: BudgetsDashboard,
    title: 'finances.budgets',
  },
  {
    path: 'reports',
    component: ReportsDashboard,
    title: 'finances.reports',
  },
  {
    path: 'dividends',
    component: DividendsDashboard,
    title: 'finances.dividends',
  },
  {
    path: 'earnings',
    component: EarningsDashboard,
    title: 'finances.earnings',
  },
  {
    path: 'watchlist',
    component: WatchlistOverview,
    title: 'finances.watchlist',
  },
];
