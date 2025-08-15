import { DataRoutes } from '@eam-js/core';
import {
  ENVIRONMENT_CONFIG,
  EnvironmentConfig,
} from '@eam-js/core/environment-config';
import { I18N_SCOPE, i18nLoaderFactory } from '@eam-js/core/i18n';
import { AccountDetailsComponent } from './account-details/account-details.component';
import { AccountsOverviewComponent } from './accounts-overview/accounts-overview.component';
import { BudgetsDashboard } from './budgets-dashboard/budgets-dashboard';
import { CategoriesManagementComponent } from './categories-management/categories-management.component';
import { FinancesDashboardComponent } from './finances-dashboard/finances-dashboard.component';
import { FinancesShellComponent } from './finances-shell/finances-shell.component';
import { InstitutionsManagementComponent } from './institutions-management/institutions-management.component';
import { MerchantsManagementComponent } from './merchants-management/merchants-management.component';
import { PortfolioManagementComponent } from './portfolio-management/portfolio-management.component';
import { RulesManagementComponent } from './rules-management/rules-management';
import { SettingsShellComponent } from './settings-shell/settings-shell.component';
import { TagsManagementComponent } from './tags-management/tags-management.component';
import { TransactionsOverviewComponent } from './transactions-overview/transactions-overview.component';

export const PATH_PARAM_ACCOUNT_ID = 'accountId';

export const routes = [
  {
    path: '',
    component: FinancesShellComponent,
    providers: [
      {
        provide: I18N_SCOPE,
        useFactory: (config: EnvironmentConfig) => ({
          scope: 'finances',
          loader: i18nLoaderFactory(
            config.languages,
            lang => import(`../i18n/${lang}.json`)
          ),
        }),
        multi: true,
        deps: [ENVIRONMENT_CONFIG],
      },
    ],
    children: [
      {
        path: 'dashboard',
        component: FinancesDashboardComponent,
        title: 'finances.dashboard',
      },
      {
        path: 'accounts',
        component: AccountsOverviewComponent,
        title: 'finances.accounts',
      },
      {
        path: `accounts/:${PATH_PARAM_ACCOUNT_ID}`,
        component: AccountDetailsComponent,
        title: 'finances.account',
      },
      {
        path: 'transactions',
        component: TransactionsOverviewComponent,
        title: 'finances.transactions',
      },
      {
        path: 'budgets',
        component: BudgetsDashboard,
        title: 'finances.budgets',
      },
      {
        path: 'settings',
        component: SettingsShellComponent,
        title: 'finances.settings',
        children: [
          {
            path: 'categories',
            component: CategoriesManagementComponent,
            title: 'finances.sec-settings.categories',
          },
          {
            path: 'portfolio',
            component: PortfolioManagementComponent,
            title: 'finances.sec-settings.portfolio',
          },
          {
            path: 'institutions',
            component: InstitutionsManagementComponent,
            title: 'finances.sec-settings.institutions',
          },
          {
            path: 'merchants',
            component: MerchantsManagementComponent,
            title: 'finances.sec-settings.merchants',
          },
          {
            path: 'tags',
            component: TagsManagementComponent,
            title: 'finances.sec-settings.tags',
          },
          {
            path: 'rules',
            component: RulesManagementComponent,
            title: 'finances.sec-settings.rules',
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
