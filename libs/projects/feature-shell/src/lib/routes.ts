import { DataRoutes } from '@eam-js/core';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { CreateProjectComponent } from './create-project/create-project.component';
import { ProjectOverviewComponent } from './project-overview/project-overview.component';
import { ViewIssueComponent } from './view-issue/view-issue.component';
import { ViewProjectComponent } from './view-project/view-project.component';

export const loader = ['en', 'de'].reduce((acc, lang) => {
  acc[lang] = () => import(`../i18n/${lang}.json`);
  return acc;
}, {} as any);

export const routes = [
  {
    path: '',
    pathMatch: 'prefix',
    providers: [
      {
        provide: TRANSLOCO_SCOPE,
        useValue: {
          scope: 'projects',
          loader,
        },
      },
    ],
    children: [
      {
        path: 'create',
        component: CreateProjectComponent,
        title: 'Create',
      },
      {
        path: ':id',
        component: ViewProjectComponent,
        title: 'View',
      },
      {
        path: ':slug/issues/:businessId',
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
