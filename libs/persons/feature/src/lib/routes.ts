import { DataRoutes } from '@eam-js/core';
import { provideI18nFeatureScope } from '@eam-js/core/i18n';

export const PATH_PARAM_UUID = 'uuid';

export const routes = [
  {
    path: '',
    pathMatch: 'prefix',
    providers: [
      provideI18nFeatureScope(
        'persons',
        lang => import(`../i18n/${lang}.json`)
      ),
    ],
    children: [
      {
        path: `:${PATH_PARAM_UUID}`,
        loadComponent: () =>
          import('./view-person/view-person').then(m => m.ViewPerson),
        title: 'persons.view-person',
      },
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./person-overview/person-overview').then(
            m => m.PersonOverview
          ),
        title: 'persons.person-overview',
      },
    ],
  },
] as DataRoutes;
