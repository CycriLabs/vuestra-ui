import { DataRoutes } from '@eam-js/core';

export const appRoutes: DataRoutes = [
  {
    path: 'auth',
    loadChildren: () => import('@eam-js/auth/feature-shell'),
  },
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
  },
  {
    path: 'projects',
    loadChildren: () => import('@eam-js/projects/feature-shell'),
    title: 'Projects',
  },
  {
    path: 'settings',
    loadChildren: () => import('@eam-js/settings/feature-shell'),
    title: 'Settings',
  },
  {
    path: 'users',
    loadChildren: () => import('@eam-js/users/feature-shell'),
    title: 'Users',
  },
  {
    path: 'error',
    loadChildren: () =>
      import('./error-route/error-route.module').then(m => m.ErrorRouteModule),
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
    data: {
      title: '404 Not Found',
    },
  },
];
