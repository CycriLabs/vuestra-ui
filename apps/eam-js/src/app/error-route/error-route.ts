import { ErrorViewComponent } from '@eam-js/components/error';
import { DataRoutes } from '@eam-js/core/common';

const routes = [
  {
    path: '',
    component: ErrorViewComponent,
  },
  {
    path: '**',
    redirectTo: '',
  },
] as DataRoutes;

export default routes;
