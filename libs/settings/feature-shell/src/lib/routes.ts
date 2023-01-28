import { DataRoutes } from '@eam-js/core';
import { SettingsComponent } from './settings/settings.component';

export const routes = [
  {
    path: '',
    component: SettingsComponent,
    children: [
      {
        path: 'public-profile',
        loadComponent: () =>
          import(
            './settings/public-profile-settings/public-profile-settings.component'
          ),
        title: 'Public profile',
      },
      {
        path: 'appearance',
        loadComponent: () =>
          import(
            './settings/appearance-settings/appearance-settings.component'
          ),
        title: 'Appearance',
      },
      {
        path: '',
        redirectTo: 'public-profile',
        pathMatch: 'full',
      },
    ],
  },
] as DataRoutes;
