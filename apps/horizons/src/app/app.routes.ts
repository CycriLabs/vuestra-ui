import { Routes } from '@angular/router';
import { LandingShell } from './landing-shell/landing-shell';

export const appRoutes: Routes = [
  {
    path: '',
    component: LandingShell,
    children: [
      {
        path: 'documentation',
        loadComponent: () =>
          import('./documentation-shell/documentation-shell').then(
            m => m.DocumentationShell
          ),
        children: [
          {
            path: 'avatar',
            loadComponent: () =>
              import('./documentation/avatar/avatar').then(m => m.Avatar),
          },
          {
            path: 'avatar-group',
            loadComponent: () =>
              import('./documentation/avatar-group/avatar-group').then(
                m => m.AvatarGroup
              ),
          },
        ],
      },
      {
        path: '',
        loadComponent: () =>
          import('./welcome-shell/welcome-shell').then(m => m.WelcomeShell),
      },
      {
        path: '**',
        loadComponent: () => import('./not-found/not-found.component'),
        data: {
          title: '404 Not Found',
        },
      },
    ],
  },
];
