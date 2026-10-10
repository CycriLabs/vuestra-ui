import { AuthGuard } from '@eam-js/core/auth';
import { DataRoutes } from '@eam-js/core/common';

export const appRoutes: DataRoutes = [
  {
    path: 'blog',
    loadChildren: () => import('@eam-js/blog/feature-shell'),
    title: 'blog',
  },
  {
    path: 'dashboard',
    loadChildren: () => import('@eam-js/dashboard/feature-shell'),
    title: 'dashboard',
  },
  {
    path: 'documents',
    loadChildren: () => import('@eam-js/documents/feature'),
    title: 'documents',
    canActivate: [AuthGuard],
  },
  {
    path: 'finances',
    loadChildren: () => import('@eam-js/finances/feature'),
    title: 'finances',
    canActivate: [AuthGuard],
  },
  {
    path: 'notes',
    loadChildren: () => import('@eam-js/notes/feature'),
    title: 'notes',
    canActivate: [AuthGuard],
  },
  {
    path: 'organizations',
    loadChildren: () => import('@eam-js/persons/feature'),
    title: 'organizations',
    canActivate: [AuthGuard],
  },
  {
    path: 'projects',
    loadChildren: () => import('@eam-js/projects/feature-shell'),
    title: 'projects',
    canActivate: [AuthGuard],
  },
  {
    path: 'profile',
    loadChildren: () => import('@eam-js/users/feature-shell'),
    title: 'settings',
    canActivate: [AuthGuard],
  },
  {
    path: 'users',
    loadChildren: () => import('@eam-js/users/feature-shell'),
    title: 'users',
    canActivate: [AuthGuard],
  },
  {
    path: 'error',
    loadChildren: () => import('./error.routes'),
    title: 'error',
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: '**',
    loadComponent: () => import('./not-found-view/not-found-view'),
    title: 'not-found',
  },
];
