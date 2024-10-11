import { DataRoutes } from '@eam-js/core';
import { AuthGuard } from '@eam-js/core/auth';

export const routes = [
  {
    path: 'profiles',
    loadChildren: () => import('./view-profile/routes'),
    canActivate: [AuthGuard],
  },
  {
    path: '',
    redirectTo: 'profiles',
    pathMatch: 'full',
  },
] as DataRoutes;
