import { DataRoutes } from '@eam-js/core';
import { CreateProjectComponent } from './create-project/create-project.component';
import { ProjectOverviewComponent } from './project-overview/project-overview.component';
import { ViewProjectComponent } from './view-project/view-project.component';

export const routes = [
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
    path: '',
    pathMatch: 'full',
    component: ProjectOverviewComponent,
    title: 'Overview',
  },
] as DataRoutes;
