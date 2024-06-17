import { DataRoutes } from '@eam-js/core';
import { AccountDetailsComponent } from './account-details/account-details.component';
import { AccountsOverviewComponent } from './accounts-overview/accounts-overview.component';
import { FinancesDashboardComponent } from './finances-dashboard/finances-dashboard.component';
import { FinancesShellComponent } from './finances-shell/finances-shell.component';
import { TransactionsOverviewComponent } from './transactions-overview/transactions-overview.component';

export const routes = [
  {
    path: '',
    component: FinancesShellComponent,
    children: [
      { path: 'dashboard', component: FinancesDashboardComponent },
      { path: 'accounts', component: AccountsOverviewComponent },
      { path: 'accounts/:id', component: AccountDetailsComponent },
      { path: 'transactions', component: TransactionsOverviewComponent },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
    ],
  },
] as DataRoutes;
