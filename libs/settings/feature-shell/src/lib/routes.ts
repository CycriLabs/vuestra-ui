import { DataRoutes } from '@eam-js/core';
import { provideTranslocoScope } from '@jsverse/transloco';
import { SettingsComponent } from './settings/settings.component';

export const loader = ['en', 'de'].reduce((acc, lang) => {
  acc[lang] = () => import(`../i18n/${lang}.json`);
  return acc;
}, {} as any);

export const routes = [
  {
    path: '',
    component: SettingsComponent,
    providers: [
      provideTranslocoScope({
        scope: 'settings',
        loader,
      }),
    ],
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
        path: 'preferences',
        loadComponent: () =>
          import(
            './settings/preferences-settings/preferences-settings.component'
          ),
        title: 'Preferences',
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
