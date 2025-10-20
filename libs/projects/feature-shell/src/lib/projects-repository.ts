import { inject } from '@angular/core';
import { ToastService } from '@eam-js/components/toast';
import { HttpError, mutationOptions, QueryClient } from '@eam-js/core/http';
import { createPayload } from '@eam-js/core/processes';
import {
  CreateIssueDto,
  CreateProjectPayloadDto,
  ProjectDto,
} from '@eam-js/projects/api';
import {
  ProjectIssuesApiService,
  PROJECTS_KEYS,
  ProjectsApiService,
} from '@eam-js/projects/data-access';
import { lastValueFrom } from 'rxjs';

export class ProjectsRepository {
  private readonly queryClient = inject(QueryClient);
  private readonly toastService = inject(ToastService);
  private readonly projectsApiService = inject(ProjectsApiService);
  private readonly projectIssuesApiService = inject(ProjectIssuesApiService);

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
      onError: (error: HttpError) => {
        this.toastService.error({
          title: 'projects.notifications.projectCreated.errorTitle',
          message: error.message,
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
      onError: (error: HttpError) => {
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
      onError: (error: HttpError) => {
        this.toastService.error({
          title: 'projects.notifications.issueCreated.errorTitle',
          message: error.message,
        });
      },
    });
  }
}
