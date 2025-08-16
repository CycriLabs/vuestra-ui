import { DataRoutes } from '@eam-js/core';
import {
  ENVIRONMENT_CONFIG,
  EnvironmentConfig,
} from '@eam-js/core/environment-config';
import { I18N_SCOPE, i18nLoaderFactory } from '@eam-js/core/i18n';
import { AccountsStore } from './accounts.store';
import { financesRoutes, FinancesShell } from './finances-shell';
import { settingsRoutes } from './settings-shell';

export const routes = [
  {
    path: '',
    component: FinancesShell,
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
      AccountsStore,
    ],
    children: [
      ...financesRoutes,
      ...settingsRoutes,
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
    ],
  },
] as DataRoutes;
