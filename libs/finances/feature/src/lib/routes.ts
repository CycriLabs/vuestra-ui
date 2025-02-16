import { DataRoutes } from '@eam-js/core';
import { AccountDetailsComponent } from './account-details/account-details.component';
import { AccountsOverviewComponent } from './accounts-overview/accounts-overview.component';
import { CategoriesManagementComponent } from './categories-management/categories-management.component';
import { FinancesDashboardComponent } from './finances-dashboard/finances-dashboard.component';
import { FinancesShellComponent } from './finances-shell/finances-shell.component';
import { InstitutionsManagementComponent } from './institutions-management/institutions-management.component';
import { MerchantsManagementComponent } from './merchants-management/merchants-management.component';
import { PortfolioManagementComponent } from './portfolio-management/portfolio-management.component';
import { SettingsShellComponent } from './settings-shell/settings-shell.component';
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
      { path: 'settings', component: SettingsShellComponent },
      { path: 'settings/categories', component: CategoriesManagementComponent },
      { path: 'settings/portfolio', component: PortfolioManagementComponent },
      {
        path: 'settings/institutions',
        component: InstitutionsManagementComponent,
      },
      { path: 'settings/merchants', component: MerchantsManagementComponent },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
    ],
  },
] as DataRoutes;
