import { DEFAULT_DIALOG_CONFIG_PROVIDER } from '@eam-js/components/dialog';
import { DataRoutes } from '@eam-js/core/common';
import { provideI18nFeatureScope } from '@eam-js/core/i18n';
import { PATH_PARAM_ORGANIZATION_ID } from './organization-details/organization-details-store';
import { PersonsShell } from './persons-shell';

export const PATH_PARAM_UUID = 'uuid';

export const routes = [
  {
    path: '',
    component: PersonsShell,
    providers: [
      DEFAULT_DIALOG_CONFIG_PROVIDER,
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
        path: `:${PATH_PARAM_ORGANIZATION_ID}`,
        loadComponent: () =>
          import('./organization-details/organization-details').then(
            m => m.OrganizationDetails
          ),
        title: 'persons.organization-details',
      },
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./organizations-overview/organizations-overview').then(
            m => m.OrganizationsOverview
          ),
        title: 'persons.organizations-overview',
      },
    ],
  },
] as DataRoutes;
