import { DataRoutes } from '@eam-js/core';
import { IssuesOverviewComponent } from './issues-overview/issues-overview.component';

export const routes = [
  {
    path: '',
    component: IssuesOverviewComponent,
    title: 'Overview',
  },
  {
    path: '**',
    redirectTo: '',
  },
] as DataRoutes;
