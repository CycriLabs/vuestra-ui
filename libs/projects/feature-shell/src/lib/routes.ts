import { DEFAULT_DIALOG_CONFIG_PROVIDER } from '@vuestra/components/dialog';
import { DataRoutes } from '@vuestra/core/common';
import { provideProjectsI18nScope } from './i18n';
import { ProjectsShell } from './projects-shell';
import { issueBoardGuard } from './view-project/board-issue';

export const PATH_PARAM_PROJECT_SLUG = 'projectSlug';
export const PATH_PARAM_BUSINESS_ID = 'businessId';

export const routes = [
  {
    path: '',
    pathMatch: 'prefix',
    component: ProjectsShell,
    providers: [DEFAULT_DIALOG_CONFIG_PROVIDER, provideProjectsI18nScope()],
    children: [
      {
        path: 'issues',
        loadComponent: () =>
          import('./issues-overview/issues-overview').then(
            m => m.IssuesOverview
          ),
        title: 'projects.issues',
      },
      // the project is a breadcrumb of its views and of its issues
      {
        path: `:${PATH_PARAM_PROJECT_SLUG}`,
        title: 'projects.viewProject',
        children: [
          {
            path: `issues/:${PATH_PARAM_BUSINESS_ID}`,
            loadComponent: () =>
              import('./view-issue/view-issue').then(m => m.ViewIssue),
            title: 'projects.viewIssue',
          },
          {
            path: '',
            loadComponent: () =>
              import('./view-project/view-project').then(m => m.ViewProject),
            children: [
              {
                path: 'details',
                loadComponent: () =>
                  import('./view-project/project-details').then(
                    m => m.ProjectDetails
                  ),
              },
              {
                path: 'milestones',
                loadComponent: () =>
                  import('./view-project/project-milestones').then(
                    m => m.ProjectMilestones
                  ),
              },
              {
                path: 'workflow',
                loadComponent: () =>
                  import('./view-project/project-workflows').then(
                    m => m.ProjectWorkflows
                  ),
              },
              {
                path: 'issues',
                loadComponent: () =>
                  import('./view-project/project-issue-table').then(
                    m => m.ProjectIssueTable
                  ),
              },
              {
                path: 'backlog',
                loadComponent: () =>
                  import('./view-project/project-backlog').then(
                    m => m.ProjectBacklog
                  ),
              },
              {
                path: 'sprint',
                ...issueBoardGuard,
                loadComponent: () =>
                  import('./view-project/project-sprint-board').then(
                    m => m.ProjectSprintBoard
                  ),
              },
              {
                path: 'boards',
                ...issueBoardGuard,
                loadComponent: () =>
                  import('./view-project/project-boards').then(
                    m => m.ProjectBoards
                  ),
              },
              { path: '', pathMatch: 'full', redirectTo: 'details' },
            ],
          },
        ],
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
