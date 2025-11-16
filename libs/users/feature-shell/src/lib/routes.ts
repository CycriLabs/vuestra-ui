import { AuthGuard } from '@eam-js/core/auth';
import { DataRoutes } from '@eam-js/core/common';
import { provideI18nFeatureScope } from '@eam-js/core/i18n';

export const routes = [
  {
    path: 'settings',
    loadComponent: () =>
      import('./settings/settings-shell').then(m => m.SettingsShell),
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
            './settings/public-profile-settings/public-profile-settings'
          ).then(m => m.PublicProfileSettings),
        title: 'settings.publicProfile',
      },
      {
        path: 'preferences',
        loadComponent: () =>
          import('./settings/preferences-settings/preferences-settings').then(
            m => m.PreferencesSettings
          ),
        title: 'settings.preferences',
      },
      {
        path: 'appearance',
        loadComponent: () =>
          import('./settings/appearance-settings/appearance-settings').then(
            m => m.AppearanceSettings
          ),
        title: 'settings.appearance',
      },
      {
        path: '',
        redirectTo: 'public-profile',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: 'profiles',
    loadComponent: () =>
      import('./view-profile/view-profile').then(m => m.ViewProfile),
    title: 'Profile',
    canActivate: [AuthGuard],
  },
  {
    path: '',
    redirectTo: 'profiles',
    pathMatch: 'full',
  },
] as DataRoutes;
