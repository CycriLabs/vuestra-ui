import { DataRoutes } from '@eam-js/core';
import {
  ENVIRONMENT_CONFIG,
  EnvironmentConfig,
} from '@eam-js/core/environment-config';
import { I18N_SCOPE, i18nLoaderFactory } from '@eam-js/core/i18n';
import { SettingsComponent } from './settings/settings.component';

export const routes = [
  {
    path: '',
    component: SettingsComponent,
    providers: [
      {
        provide: I18N_SCOPE,
        useFactory: (config: EnvironmentConfig) => ({
          scope: 'settings',
          loader: i18nLoaderFactory(
            config.languages,
            lang => import(`../i18n/${lang}.json`)
          ),
        }),
        multi: true,
        deps: [ENVIRONMENT_CONFIG],
      },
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
