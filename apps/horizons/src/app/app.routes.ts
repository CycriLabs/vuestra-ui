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
        path: 'blocks',
        loadComponent: () =>
          import('./blocks/blocks-view').then(m => m.BlocksView),
        title: 'Blocks',
      },
      {
        path: 'theme-generator',
        loadComponent: () =>
          import('./theme-generator/theme-generator-view').then(
            m => m.ThemeGeneratorView
          ),
        title: 'Theme Generator',
      },
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./home/home-view').then(m => m.HomeView),
        title: 'Home',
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
