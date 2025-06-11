import { DataRoutes } from '@eam-js/core';
import { provideI18nScope } from '@eam-js/core/i18n';

export const PATH_PARAM_PROJECT_SLUG = 'projectSlug';
export const PATH_PARAM_BUSINESS_ID = 'businessId';

export const loader = ['en', 'de'].reduce((acc, lang) => {
  acc[lang] = () => import(`../i18n/${lang}.json`);
  return acc;
}, {} as any);

export const routes = [
  {
    path: '',
    pathMatch: 'prefix',
    providers: [
      provideI18nScope({
        scope: 'projects',
        loader,
      }),
    ],
    children: [
      {
        path: 'issues',
        loadComponent: () =>
          import('./issues-overview/issues-overview.component').then(
            m => m.IssuesOverviewComponent
          ),
        title: 'Issues Overview',
      },
      {
        path: 'create',
        loadComponent: () =>
          import('./create-project/create-project.component').then(
            m => m.CreateProjectComponent
          ),
        title: 'Create',
      },
      {
        path: `:${PATH_PARAM_PROJECT_SLUG}`,
        loadComponent: () =>
          import('./view-project/view-project.component').then(
            m => m.ViewProjectComponent
          ),
        title: 'View',
      },
      {
        path: `:${PATH_PARAM_PROJECT_SLUG}/issues/:${PATH_PARAM_BUSINESS_ID}`,
        loadComponent: () =>
          import('./view-issue/view-issue.component').then(
            m => m.ViewIssueComponent
          ),
        title: 'View',
      },
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./project-overview/project-overview.component').then(
            m => m.ProjectOverviewComponent
          ),
        title: 'Overview',
      },
    ],
  },
] as DataRoutes;
