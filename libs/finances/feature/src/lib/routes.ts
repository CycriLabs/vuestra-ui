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
import { TagsManagementComponent } from './tags-management/tags-management.component';
import { TransactionsOverviewComponent } from './transactions-overview/transactions-overview.component';

export const PATH_PARAM_ACCOUNT_ID = 'accountId';

export const routes = [
  {
    path: '',
    component: FinancesShellComponent,
    children: [
      {
        path: 'dashboard',
        component: FinancesDashboardComponent,
        title: 'Dashboard',
      },
      {
        path: 'accounts',
        component: AccountsOverviewComponent,
        title: 'Accounts',
      },
      {
        path: `accounts/:${PATH_PARAM_ACCOUNT_ID}`,
        component: AccountDetailsComponent,
        title: 'Account',
      },
      {
        path: 'transactions',
        component: TransactionsOverviewComponent,
        title: 'Transactions',
      },
      {
        path: 'settings',
        component: SettingsShellComponent,
        title: 'Settings',
        children: [
          {
            path: 'categories',
            component: CategoriesManagementComponent,
            title: 'Categories',
          },
          {
            path: 'portfolio',
            component: PortfolioManagementComponent,
            title: 'Portfolio',
          },
          {
            path: 'institutions',
            component: InstitutionsManagementComponent,
            title: 'Institutions',
          },
          {
            path: 'merchants',
            component: MerchantsManagementComponent,
            title: 'Merchants',
          },
          {
            path: 'tags',
            component: TagsManagementComponent,
            title: 'Tags',
          },
        ],
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
    ],
  },
] as DataRoutes;
