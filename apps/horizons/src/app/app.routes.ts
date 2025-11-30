import { Routes } from '@angular/router';
import { LandingShell } from './landing-shell/landing-shell';

export const appRoutes: Routes = [
  {
    path: '',
    component: LandingShell,
    children: [
      {
        path: 'documentation',
        loadChildren: () => import('./documentation-shell'),
      },
      {
        path: '',
        loadComponent: () =>
          import('./welcome-shell/welcome-shell').then(m => m.WelcomeShell),
      },
      {
        path: '**',
        loadComponent: () => import('./not-found/not-found-view'),
        data: {
          title: '404 Not Found',
        },
      },
    ],
  },
];
