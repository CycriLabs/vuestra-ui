import {
  MAT_DIALOG_DEFAULT_OPTIONS,
  type AutoFocusTarget,
  type MatDialogConfig,
} from '@angular/material/dialog';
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
        provide: MAT_DIALOG_DEFAULT_OPTIONS,
        useValue: {
          width: '800px',
          maxWidth: '800px',
          disableClose: true,
          autoFocus: 'first-tabbable' satisfies AutoFocusTarget,
        } satisfies MatDialogConfig,
      },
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
