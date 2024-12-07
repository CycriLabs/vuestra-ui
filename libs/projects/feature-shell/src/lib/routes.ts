import { DataRoutes } from '@eam-js/core';
import { provideTranslocoScope } from '@jsverse/transloco';
import { CreateProjectComponent } from './create-project/create-project.component';
import { IssuesOverviewComponent } from './issues-overview/issues-overview.component';
import { ProjectOverviewComponent } from './project-overview/project-overview.component';
import { ViewIssueComponent } from './view-issue/view-issue.component';
import { ViewProjectComponent } from './view-project/view-project.component';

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
      provideTranslocoScope({
        scope: 'projects',
        loader,
      }),
    ],
    children: [
      {
        path: 'issues',
        component: IssuesOverviewComponent,
        title: 'Issues Overview',
      },
      {
        path: 'create',
        component: CreateProjectComponent,
        title: 'Create',
      },
      {
        path: `:${PATH_PARAM_PROJECT_SLUG}`,
        component: ViewProjectComponent,
        title: 'View',
      },
      {
        path: `:${PATH_PARAM_PROJECT_SLUG}/issues/:${PATH_PARAM_BUSINESS_ID}`,
        component: ViewIssueComponent,
        title: 'View',
      },
      {
        path: '',
        pathMatch: 'full',
        component: ProjectOverviewComponent,
        title: 'Overview',
      },
    ],
  },
] as DataRoutes;
