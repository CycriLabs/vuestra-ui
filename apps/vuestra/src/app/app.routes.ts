import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthGuard, AuthService, checkSession } from '@vuestra/core/auth';
import { DataRoutes } from '@vuestra/core/common';

export const appRoutes: DataRoutes = [
  {
    path: 'agent-sessions',
    loadChildren: () => import('@vuestra/agent-sessions/feature'),
    title: 'agent-sessions',
    canActivate: [AuthGuard],
  },
  {
    path: 'batches',
    loadChildren: () => import('@vuestra/batches/feature'),
    title: 'batch-jobs',
    canActivate: [AuthGuard],
  },
  {
    path: 'blog',
    loadChildren: () => import('@vuestra/blog/feature-shell'),
    title: 'blog',
    canActivate: [checkSession],
  },
  {
    path: 'dashboard',
    loadChildren: () => import('@vuestra/dashboard/feature-shell'),
    title: 'dashboard',
    canActivate: [AuthGuard],
  },
  {
    path: 'home',
    loadComponent: () => import('./landing-view/landing-view'),
    title: 'home',
    // The landing page is only meant for anonymous users, authenticated users
    // start with their dashboard instead.
    canActivate: [
      checkSession,
      () =>
        !inject(AuthService).canActivateProtectedRoutes() ||
        inject(Router).createUrlTree(['/dashboard']),
    ],
  },
  {
    path: 'documents',
    loadChildren: () => import('@vuestra/documents/feature'),
    title: 'documents',
    canActivate: [AuthGuard],
  },
  {
    path: 'finances',
    loadChildren: () => import('@vuestra/finances/feature'),
    title: 'finances',
    canActivate: [AuthGuard],
  },
  {
    path: 'notes',
    loadChildren: () => import('@vuestra/notes/feature'),
    title: 'notes',
    canActivate: [AuthGuard],
  },
  {
    path: 'organizations',
    loadChildren: () => import('@vuestra/persons/feature'),
    title: 'organizations',
    canActivate: [AuthGuard],
  },
  {
    path: 'projects',
    loadChildren: () => import('@vuestra/projects/feature-shell'),
    title: 'projects',
    canActivate: [AuthGuard],
  },
  {
    path: 'profile',
    loadChildren: () => import('@vuestra/users/feature-shell'),
    title: 'settings',
    canActivate: [AuthGuard],
  },
  {
    path: 'users',
    loadChildren: () => import('@vuestra/users/feature-shell'),
    title: 'users',
    canActivate: [AuthGuard],
  },
  {
    path: 'error',
    loadChildren: () => import('./error.routes'),
    title: 'error',
    canActivate: [checkSession],
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: '**',
    loadComponent: () => import('./not-found-view/not-found-view'),
    title: 'not-found',
    canActivate: [checkSession],
  },
];
