import { DataRoutes } from '@vuestra/core/common';
import { provideI18nFeatureScope } from '@vuestra/core/i18n';
import { DashboardDisplay } from './dashboard/dashboard-display';

export const PATH_PARAM_DASHBOARD_ID = 'dashboardId';

export const routes = [
  {
    path: '',
    providers: [
      provideI18nFeatureScope(
        'dashboards',
        lang => import(`../i18n/${lang}.json`)
      ),
    ],
    children: [
      {
        path: '',
        component: DashboardDisplay,
        title: 'dashboard',
      },
      {
        path: `:${PATH_PARAM_DASHBOARD_ID}`,
        component: DashboardDisplay,
        title: 'dashboard',
      },
    ],
  },
] as DataRoutes;
