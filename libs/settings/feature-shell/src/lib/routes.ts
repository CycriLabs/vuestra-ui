import { DataRoutes } from '@eam-js/core';
import { provideI18nFeatureScope } from '@eam-js/core/i18n';
import { SettingsComponent } from './settings/settings.component';

export const routes = [
  {
    path: '',
    component: SettingsComponent,
    providers: [
      provideI18nFeatureScope(
        'settings',
        lang => import(`../i18n/${lang}.json`)
      ),
    ],
    children: [
      {
        path: 'public-profile',
        loadComponent: () =>
          import(
            './settings/public-profile-settings/public-profile-settings.component'
          ).then(m => m.PublicProfileSettingsComponent),
        title: 'Public profile',
      },
      {
        path: 'preferences',
        loadComponent: () =>
          import(
            './settings/preferences-settings/preferences-settings.component'
          ).then(m => m.PreferencesSettingsComponent),
        title: 'Preferences',
      },
      {
        path: 'appearance',
        loadComponent: () =>
          import(
            './settings/appearance-settings/appearance-settings.component'
          ).then(m => m.AppearanceSettingsComponent),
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
