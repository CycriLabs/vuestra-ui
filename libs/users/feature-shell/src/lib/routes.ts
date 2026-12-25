import { permissionGuard } from '@vuestra/access/shared';
import { DEFAULT_DIALOG_CONFIG_PROVIDER } from '@vuestra/components/dialog';
import { AuthGuard } from '@vuestra/core/auth';
import { DataRoutes } from '@vuestra/core/common';
import { provideI18nFeatureScope } from '@vuestra/core/i18n';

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
    canActivate: [AuthGuard],
    children: [
      {
        path: 'public-profile',
        loadComponent: () =>
          import('./settings/public-profile-settings/public-profile-settings').then(
            m => m.PublicProfileSettings
          ),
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
        path: 'notifications',
        loadComponent: () =>
          import('./settings/notifications-settings/notifications-settings').then(
            m => m.NotificationsSettings
          ),
        title: 'settings.notifications',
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
    providers: [
      provideI18nFeatureScope(
        'settings',
        lang => import(`../i18n/${lang}.json`)
      ),
    ],
    title: 'settings.profile.viewProfile',
    canActivate: [AuthGuard],
  },
  {
    path: 'roles',
    loadComponent: () => import('./roles/roles-shell').then(m => m.RolesShell),
    providers: [
      DEFAULT_DIALOG_CONFIG_PROVIDER,
      provideI18nFeatureScope(
        'roles',
        lang => import(`../i18n/roles/${lang}.json`)
      ),
    ],
    title: 'roles.title',
    canActivate: [AuthGuard, permissionGuard('access.roles.manage')],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./roles/roles-overview').then(m => m.RolesOverview),
      },
      {
        path: ':roleId',
        loadComponent: () =>
          import('./roles/role-details').then(m => m.RoleDetails),
        title: 'roles.role',
      },
    ],
  },
  {
    path: '',
    redirectTo: 'profiles',
    pathMatch: 'full',
  },
] as DataRoutes;
