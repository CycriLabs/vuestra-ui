import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { DataRoutes } from '@eam-js/core';

export const routes: DataRoutes = [
  {
    path: 'auth',
    loadChildren: () =>
      import('@eam-js/auth/feature-shell').then(m => m.AuthFeatureShellModule),
  },
  {
    path: 'blog',
    loadChildren: () => import('@eam-js/blog/feature-shell'),
    title: 'Blog',
  },
  {
    path: 'dashboard',
    loadChildren: () =>
      import('@eam-js/dashboard/feature-shell').then(
        m => m.DashboardFeatureShellModule
      ),
    title: 'Dashboard',
  },
  {
    path: 'projects',
    loadChildren: () =>
      import('@eam-js/projects/feature-shell').then(
        m => m.ProjectsFeatureShellModule
      ),
    title: 'Projects',
  },
  {
    path: 'issues',
    loadChildren: () =>
      import('@eam-js/issues/feature-shell').then(
        m => m.IssuesFeatureShellModule
      ),
    title: 'Issues',
  },
  {
    path: 'settings',
    loadChildren: () =>
      import('@eam-js/settings/feature-shell').then(
        m => m.SettingsFeatureShellModule
      ),
    title: 'Settings',
  },
  {
    path: 'users',
    loadChildren: () =>
      import('@eam-js/users/feature-shell').then(
        m => m.UsersFeatureShellModule
      ),
    title: 'Users',
  },
  {
    path: 'error',
    loadChildren: () =>
      import('./containers/error-route/error-route.module').then(
        m => m.ErrorRouteModule
      ),
    title: 'Error',
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: '**',
    loadChildren: () =>
      import('@eam-js/components/not-found').then(m => m.NotFoundModule),
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      useHash: true,
    }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
