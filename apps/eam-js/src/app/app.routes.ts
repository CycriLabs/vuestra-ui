import { DataRoutes } from '@eam-js/core';
import { AuthGuard } from '@eam-js/core/auth';

export const appRoutes: DataRoutes = [
  {
    path: 'blog',
    loadChildren: () => import('@eam-js/blog/feature-shell'),
    title: 'Blog',
  },
  {
    path: 'dashboard',
    loadChildren: () => import('@eam-js/dashboard/feature-shell'),
    title: 'Dashboard',
  },
  {
    path: 'finances',
    loadChildren: () => import('@eam-js/finances/feature'),
    title: 'Finances',
    canActivate: [AuthGuard],
  },
  {
    path: 'projects',
    loadChildren: () => import('@eam-js/projects/feature-shell'),
    title: 'Projects',
    canActivate: [AuthGuard],
  },
  {
    path: 'settings',
    loadChildren: () => import('@eam-js/settings/feature-shell'),
    title: 'Settings',
    canActivate: [AuthGuard],
  },
  {
    path: 'users',
    loadChildren: () => import('@eam-js/users/feature-shell'),
    title: 'Users',
    canActivate: [AuthGuard],
  },
  {
    path: 'error',
    loadChildren: () => import('./error-route/error-route'),
    title: 'Error',
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: '**',
    loadComponent: () => import('./not-found/not-found.component'),
    title: '404 Not Found',
  },
];
