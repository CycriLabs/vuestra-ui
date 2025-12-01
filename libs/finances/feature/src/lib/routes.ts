import {
  MAT_DIALOG_DEFAULT_OPTIONS,
  type AutoFocusTarget,
  type MatDialogConfig,
} from '@eam-js/components/dialog';
import { DataRoutes } from '@eam-js/core/common';
import { provideI18nFeatureScope } from '@eam-js/core/i18n';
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
