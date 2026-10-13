import { HttpContext } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { createPayload } from '@eam-js/backend/api';
import { ToastService } from '@eam-js/components/toast';
import {
  ApiError,
  keepPreviousData,
  mutationOptions,
  QueryClient,
  queryOptions,
  REDIRECT_ON_404,
} from '@eam-js/core/http';
import {
  CreateIssueDto,
  CreateMilestoneDto,
  CreateProjectPayloadDto,
  CreateWorkflowPayloadDto,
  ProjectDto,
  ProjectRequestParamDto,
  UpdateProjectDto,
} from '@eam-js/projects/api';
import { lastValueFrom } from 'rxjs';
import {
  PROJECT_COMMENTS_KEYS,
  ProjectCommentsApiService,
} from './project-comments-api.service';
import {
  PROJECT_ISSUES_KEYS,
  ProjectIssuesApiService,
} from './project-issues-api.service';
import {
  PROJECT_MILESTONES_KEYS,
  ProjectMilestonesApiService,
} from './project-milestones-api.service';
import { PROJECTS_KEYS, ProjectsApiService } from './projects-api.service';
import { WORKFLOWS_KEYS, WorkflowsApiService } from './workflows-api.service';

@Service()
export class ProjectsRepository {
  private readonly queryClient = inject(QueryClient);
  private readonly toastService = inject(ToastService);
  private readonly projectsApiService = inject(ProjectsApiService);
  private readonly projectIssuesApiService = inject(ProjectIssuesApiService);
  private readonly projectCommentsApiService = inject(
    ProjectCommentsApiService
  );
  private readonly projectMilestonesApiService = inject(
    ProjectMilestonesApiService
  );
  private readonly workflowsApiService = inject(WorkflowsApiService);

  projects(params: ProjectRequestParamDto) {
    return queryOptions({
      queryKey: PROJECTS_KEYS.criteria(params),
      queryFn: () => lastValueFrom(this.projectsApiService.read(params)),
      placeholderData: keepPreviousData,
    });
  }

  project(projectSlug: string) {
    return queryOptions({
      queryKey: PROJECTS_KEYS.project(projectSlug),
      queryFn: () =>
        lastValueFrom(
          this.projectsApiService.readOne(projectSlug, {
            context: new HttpContext().set(REDIRECT_ON_404, true),
          })
        ),
    });
  }

  issues(projectSlug: string) {
    return queryOptions({
      queryKey: PROJECT_ISSUES_KEYS.issues(projectSlug),
      queryFn: () =>
        lastValueFrom(
          this.projectIssuesApiService.read(projectSlug, {
            $top: 5,
            $sort: ['created,desc'],
          })
        ),
    });
  }

  comments(projectSlug: string) {
    return queryOptions({
      queryKey: PROJECT_COMMENTS_KEYS.comments(projectSlug),
      queryFn: () =>
        lastValueFrom(
          this.projectCommentsApiService.read(projectSlug, {
            $top: 5,
            $sort: ['created,desc'],
          })
        ),
    });
  }

  milestones(projectSlug: string) {
    return queryOptions({
      queryKey: PROJECT_MILESTONES_KEYS.milestones(projectSlug),
      queryFn: () =>
        lastValueFrom(
          this.projectMilestonesApiService.read(projectSlug, {
            $top: 5,
            $sort: ['created,desc'],
          })
        ),
    });
  }

  createProject() {
    return mutationOptions({
      mutationFn: ({ payload }: { payload: CreateProjectPayloadDto }) =>
        lastValueFrom(this.projectsApiService.create(createPayload(payload))),
      onSuccess: () => {
        this.toastService.success({
          title: 'projects.notifications.projectCreated.title',
          message: 'projects.notifications.projectCreated.message',
        });
        this.queryClient.invalidateQueries({
          queryKey: PROJECTS_KEYS.criteria({}),
        });
      },
      onError: (error: ApiError) => {
        this.toastService.error({
          title: 'projects.notifications.projectCreated.errorTitle',
          message: error.message,
        });
      },
    });
  }

  updateProject() {
    return mutationOptions({
      mutationFn: ({
        projectSlug,
        payload,
      }: {
        projectSlug: string;
        payload: UpdateProjectDto;
      }) =>
        lastValueFrom(
          this.projectsApiService.update(projectSlug, createPayload(payload))
        ),
      onSuccess: (_, variables) => {
        this.toastService.success({
          title: 'projects.notifications.projectUpdated.title',
          message: 'projects.notifications.projectUpdated.message',
        });
        this.queryClient.invalidateQueries({
          queryKey: PROJECTS_KEYS.project(variables.projectSlug),
        });
      },
    });
  }

  deleteProject() {
    return mutationOptions({
      mutationFn: (project: ProjectDto) =>
        lastValueFrom(this.projectsApiService.delete(project.slug)),
      onSuccess: (_, project) => {
        this.toastService.success({
          title: 'projects.notifications.projectDeleted.title',
          message: 'projects.notifications.projectDeleted.message',
          params: {
            project,
          },
        });
      },
      onError: (error: ApiError) => {
        this.toastService.error({
          title: 'projects.notifications.projectDeleted.errorTitle',
          message: error.message,
        });
      },
    });
  }

  createIssue() {
    return mutationOptions({
      mutationFn: (payload: { project: ProjectDto; request: CreateIssueDto }) =>
        lastValueFrom(
          this.projectIssuesApiService.create(
            payload.project.slug,
            createPayload(payload.request)
          )
        ),
      onSuccess: issue => {
        this.toastService.success({
          title: 'projects.notifications.issueCreated.title',
          message: 'projects.notifications.issueCreated.message',
          params: {
            issue,
          },
        });
      },
      onError: (error: ApiError) => {
        this.toastService.error({
          title: 'projects.notifications.issueCreated.errorTitle',
          message: error.message,
        });
      },
    });
  }

  createMilestone() {
    return mutationOptions({
      mutationFn: (payload: {
        project: ProjectDto;
        request: CreateMilestoneDto;
      }) =>
        lastValueFrom(
          this.projectMilestonesApiService.create(
            payload.project.slug,
            createPayload(payload.request)
          )
        ),
      onSuccess: milestone => {
        this.toastService.success({
          title: 'projects.notifications.milestoneCreated.title',
          message: 'projects.notifications.milestoneCreated.message',
          params: {
            milestone,
          },
        });
      },
      onError: (error: ApiError) => {
        this.toastService.error({
          title: 'projects.notifications.milestoneCreated.errorTitle',
          message: error.message,
        });
      },
    });
  }

  workflows() {
    return queryOptions({
      queryKey: WORKFLOWS_KEYS.criteria({}),
      queryFn: () => lastValueFrom(this.workflowsApiService.read({})),
    });
  }

  workflow(workflowId: string) {
    return queryOptions({
      queryKey: WORKFLOWS_KEYS.workflow(workflowId),
      queryFn: () =>
        lastValueFrom(this.workflowsApiService.readOne(workflowId)),
      enabled: !!workflowId,
    });
  }

  createWorkflow() {
    return mutationOptions({
      mutationFn: (payload: CreateWorkflowPayloadDto) =>
        lastValueFrom(this.workflowsApiService.create(createPayload(payload))),
      onSuccess: (workflow, { projectSlug }) => {
        this.queryClient.invalidateQueries({
          queryKey: WORKFLOWS_KEYS.criteria({}),
        });
        if (projectSlug) {
          this.queryClient.invalidateQueries({
            queryKey: PROJECTS_KEYS.project(projectSlug),
          });
        }
        this.toastService.success({
          title: 'projects.notifications.workflowCreated.title',
          message: 'projects.notifications.workflowCreated.message',
          params: {
            workflow,
          },
        });
      },
      onError: (error: ApiError) => {
        this.toastService.error({
          title: 'projects.notifications.workflowCreated.errorTitle',
          message: error.message,
        });
      },
    });
  }
}
