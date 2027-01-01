import { DataRoutes } from '@vuestra/core/common';
import dashboardRoutes from '@vuestra/dashboard/feature-shell';
import { provideAppWidgets } from './widgets';

/**
 * The dashboard with the widgets of the app. Registered here instead of in the
 * app config, so that their definitions are not part of the main bundle.
 */
const routes = [
  {
    path: '',
    providers: [provideAppWidgets()],
    children: dashboardRoutes,
  },
] as DataRoutes;

export default routes;
