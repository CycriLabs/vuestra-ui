import { DEFAULT_DIALOG_CONFIG_PROVIDER } from '@vuestra/components/dialog';
import { DataRoutes } from '@vuestra/core/common';
import { provideI18nFeatureScope } from '@vuestra/core/i18n';
import { documentsRoutes, DocumentsShell } from './documents-shell';

export const routes = [
  {
    path: '',
    component: DocumentsShell,
    providers: [
      DEFAULT_DIALOG_CONFIG_PROVIDER,
      provideI18nFeatureScope(
        'documents',
        lang => import(`../i18n/${lang}.json`)
      ),
    ],
    children: [
      ...documentsRoutes,
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
    ],
  },
] as DataRoutes;
