import {
  MAT_DIALOG_DEFAULT_OPTIONS,
  type AutoFocusTarget,
  type MatDialogConfig,
} from '@eam-js/components/dialog';
import { DataRoutes } from '@eam-js/core/common';
import { provideI18nFeatureScope } from '@eam-js/core/i18n';
import { documentsRoutes, DocumentsShell } from './documents-shell';

export const routes = [
  {
    path: '',
    component: DocumentsShell,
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
