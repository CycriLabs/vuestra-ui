import { ErrorView } from '@vuestra/components/error';
import { DataRoutes } from '@vuestra/core/common';

const routes = [
  {
    path: '',
    component: ErrorView,
  },
  {
    path: '**',
    redirectTo: '',
  },
] as DataRoutes;

export default routes;
