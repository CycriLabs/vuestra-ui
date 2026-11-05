import { DEFAULT_DIALOG_CONFIG_PROVIDER } from '@vuestra/components/dialog';
import { DataRoutes } from '@vuestra/core/common';
import { provideI18nFeatureScope } from '@vuestra/core/i18n';
import { AccountsStore } from './accounts.store';
import { financesRoutes, FinancesShell } from './finances-shell';
import { settingsRoutes } from './settings-shell';

export const routes = [
  {
    path: '',
    component: FinancesShell,
    providers: [
      DEFAULT_DIALOG_CONFIG_PROVIDER,
      provideI18nFeatureScope(
        'finances',
        lang => import(`../i18n/${lang}.json`)
      ),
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
