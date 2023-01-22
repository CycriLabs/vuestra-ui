import { AuthGuardService } from '@eam-js/auth/data-access';
import { DataRoutes } from '@eam-js/core';

export const routes = [
  {
    path: 'profiles',
    loadChildren: () =>
      import('./view-profile/routes'),
    canActivate: [AuthGuardService],
  },
  {
    path: '',
    redirectTo: 'profiles',
    pathMatch: 'full',
  },
] as DataRoutes;
