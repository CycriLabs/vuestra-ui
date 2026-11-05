import { DataRoutes } from '@vuestra/core/common';
import { DashboardDisplay } from './dashboard/dashboard-display';

export const PATH_PARAM_DASHBOARD_ID = 'dashboardId';

export const routes = [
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
] as DataRoutes;
