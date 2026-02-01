import { DataRoutes } from '@eam-js/core/common';

export const routes = [
  {
    path: '',
    loadComponent: () => import('./welcome-shell').then(m => m.WelcomeShell),
    title: 'Welcome',
    children: [
      {
        path: 'info',
        loadComponent: () => import('./info-view').then(m => m.InfoView),
        title: 'Info',
      },
      {
        path: 'examples',
        loadComponent: () =>
          import('./examples/examples-view').then(m => m.ExamplesView),
        title: 'Examples',
      },
      {
        path: 'examples/dashboard',
        loadComponent: () =>
          import('./examples/dashboard-view').then(n => n.DashboardView),
        title: 'Dashboard',
      },
      {
        path: '',
        redirectTo: 'info',
        pathMatch: 'full',
      },
    ],
  },
] as DataRoutes;
