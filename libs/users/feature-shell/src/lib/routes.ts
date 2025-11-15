import { AuthGuard } from '@eam-js/core/auth';
import { DataRoutes } from '@eam-js/core/common';

export const routes = [
  {
    path: 'profiles',
    loadComponent: () =>
      import('./view-profile/view-profile.component').then(
        m => m.ViewProfileComponent
      ),
    title: 'Profile',
    canActivate: [AuthGuard],
  },
  {
    path: '',
    redirectTo: 'profiles',
    pathMatch: 'full',
  },
] as DataRoutes;
