import { DataRoutes } from '@eam-js/core';
import { IssuesOverviewComponent } from './issues-overview/issues-overview.component';
import { ViewIssueComponent } from './view-issue/view-issue.component';

export const routes = [
  {
    path: '',
    component: IssuesOverviewComponent,
    title: 'Overview',
  },
  {
    path: ':id',
    component: ViewIssueComponent,
    title: 'View',
  },
  {
    path: '**',
    redirectTo: '',
  },
] as DataRoutes;
