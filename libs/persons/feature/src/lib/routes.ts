import {
  MAT_DIALOG_DEFAULT_OPTIONS,
  type AutoFocusTarget,
  type MatDialogConfig,
} from '@eam-js/components/dialog';
import { DataRoutes } from '@eam-js/core/common';
import { provideI18nFeatureScope } from '@eam-js/core/i18n';
import { PersonsShell } from './persons-shell';

export const PATH_PARAM_UUID = 'uuid';

export const routes = [
  {
    path: '',
    component: PersonsShell,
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
        'persons',
        lang => import(`../i18n/${lang}.json`)
      ),
    ],
    children: [
      {
        path: `persons/:${PATH_PARAM_UUID}`,
        loadComponent: () =>
          import('./view-person/view-person').then(m => m.ViewPerson),
        title: 'persons.view-person',
      },
      {
        path: 'persons',
        pathMatch: 'full',
        loadComponent: () =>
          import('./persons-overview/persons-overview').then(
            m => m.PersonsOverview
          ),
        title: 'persons.persons-overview',
      },
      {
        path: '',
        redirectTo: 'persons',
        pathMatch: 'full',
      },
    ],
  },
] as DataRoutes;
