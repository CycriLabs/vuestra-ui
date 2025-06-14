import { DataRoutes } from '@eam-js/core';
import { AuthGuard } from '@eam-js/core/auth';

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
