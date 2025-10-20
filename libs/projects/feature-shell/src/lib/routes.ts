import {
  AutoFocusTarget,
  MAT_DIALOG_DEFAULT_OPTIONS,
  MatDialogConfig,
} from '@angular/material/dialog';
import { DataRoutes } from '@eam-js/core';
import { provideI18nFeatureScope } from '@eam-js/core/i18n';
import { ProjectsShell } from './projects-shell';

export const PATH_PARAM_PROJECT_SLUG = 'projectSlug';
export const PATH_PARAM_BUSINESS_ID = 'businessId';

export const routes = [
  {
    path: '',
    pathMatch: 'prefix',
    component: ProjectsShell,
    providers: [
      {
        provide: MAT_DIALOG_DEFAULT_OPTIONS,
        useValue: {
          width: '800px',
          maxWidth: '800px',
          disableClose: true,
          autoFocus: 'first-tabbable' satisfies AutoFocusTarget,
        } satisfies MatDialogConfig,
      },
      provideI18nFeatureScope(
        'projects',
        lang => import(`../i18n/${lang}.json`)
      ),
    ],
    children: [
      {
        path: 'issues',
        loadComponent: () =>
          import('./issues-overview/issues-overview.component').then(
            m => m.IssuesOverviewComponent
          ),
        title: 'projects.issues',
      },
      {
        path: `:${PATH_PARAM_PROJECT_SLUG}`,
        loadComponent: () =>
          import('./view-project/view-project.component').then(
            m => m.ViewProjectComponent
          ),
        title: 'projects.viewProject',
      },
      {
        path: `:${PATH_PARAM_PROJECT_SLUG}/issues/:${PATH_PARAM_BUSINESS_ID}`,
        loadComponent: () =>
          import('./view-issue/view-issue.component').then(
            m => m.ViewIssueComponent
          ),
        title: 'projects.viewIssue',
      },
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./projects-overview/projects-overview').then(
            m => m.ProjectsOverview
          ),
        title: 'projects.overview',
      },
    ],
  },
] as DataRoutes;
