import { HttpContext } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { createPayload } from '@vuestra/backend/api';
import {
  keepPreviousData,
  mutationOptions,
  QueryClient,
  queryOptions,
  REDIRECT_ON_404,
} from '@vuestra/core/http';
import {
  CreateIssueDto,
  CreateMilestoneDto,
  CreateProjectPayloadDto,
  CreateWorkflowPayloadDto,
  IssueDto,
  MilestoneDto,
  ProjectAttachmentDto,
  ProjectDto,
  ProjectRequestParamDto,
  UpdateMilestoneDto,
  UpdateProjectDto,
  WorkflowDto,
} from '@vuestra/projects/api';
import { lastValueFrom } from 'rxjs';
import {
  PROJECT_ATTACHMENTS_KEYS,
  ProjectAttachmentsApiService,
} from './project-attachments-api.service';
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
  private readonly projectsApiService = inject(ProjectsApiService);
  private readonly projectIssuesApiService = inject(ProjectIssuesApiService);
  private readonly projectCommentsApiService = inject(
    ProjectCommentsApiService
  );
  private readonly projectMilestonesApiService = inject(
    ProjectMilestonesApiService
  );
  private readonly projectAttachmentsApiService = inject(
    ProjectAttachmentsApiService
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

  /** The five most recently updated issues of the project. */
  issues(projectSlug: string) {
    return queryOptions({
      queryKey: PROJECT_ISSUES_KEYS.issues(projectSlug),
      queryFn: () =>
        lastValueFrom(
          this.projectIssuesApiService.read(projectSlug, {
            $top: 5,
            $sort: ['updated,desc'],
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
            $top: 100,
            $sort: ['created,desc'],
          })
        ),
    });
  }

  attachments(projectSlug: string) {
    return queryOptions({
      queryKey: PROJECT_ATTACHMENTS_KEYS.project(projectSlug),
      queryFn: () =>
        lastValueFrom(this.projectAttachmentsApiService.list(projectSlug)),
    });
  }

  issueAttachments(projectSlug: string, businessId: string) {
    return queryOptions({
      queryKey: PROJECT_ATTACHMENTS_KEYS.issue(projectSlug, businessId),
      queryFn: () =>
        lastValueFrom(
          this.projectAttachmentsApiService.listForIssue(
            projectSlug,
            businessId
          )
        ),
    });
  }

  createProject() {
    return mutationOptions({
      mutationFn: ({ payload }: { payload: CreateProjectPayloadDto }) =>
        lastValueFrom(this.projectsApiService.create(createPayload(payload))),
      meta: {
        notify: {
          success: {
            title: 'projects.notifications.projectCreated.title',
            message: 'projects.notifications.projectCreated.message',
          },
          error: { title: 'projects.notifications.projectCreated.errorTitle' },
        },
      },
      onSuccess: () => {
        this.queryClient.invalidateQueries({
          queryKey: PROJECTS_KEYS.criteria({}),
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
      meta: {
        notify: {
          success: {
            title: 'projects.notifications.projectUpdated.title',
            message: 'projects.notifications.projectUpdated.message',
          },
        },
      },
      onSuccess: (_, variables) => {
        this.queryClient.invalidateQueries({
          queryKey: PROJECTS_KEYS.project(variables.projectSlug),
        });
        // which workflows can be attached depends on the projects using them
        if (variables.payload.workflowId) {
          this.queryClient.invalidateQueries({
            queryKey: WORKFLOWS_KEYS.criteria({}),
          });
        }
      },
    });
  }

  deleteProject() {
    return mutationOptions({
      mutationFn: (project: ProjectDto) =>
        lastValueFrom(this.projectsApiService.delete(project.slug)),
      meta: {
        notify: {
          success: {
            title: 'projects.notifications.projectDeleted.title',
            message: 'projects.notifications.projectDeleted.message',
            params: (_: unknown, project: ProjectDto) => ({ project }),
          },
          error: { title: 'projects.notifications.projectDeleted.errorTitle' },
        },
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
      meta: {
        notify: {
          success: {
            title: 'projects.notifications.issueCreated.title',
            message: 'projects.notifications.issueCreated.message',
            params: (issue: IssueDto) => ({ issue }),
          },
          error: { title: 'projects.notifications.issueCreated.errorTitle' },
        },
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
      meta: {
        notify: {
          success: {
            title: 'projects.notifications.milestoneCreated.title',
            message: 'projects.notifications.milestoneCreated.message',
            params: (milestone: MilestoneDto) => ({ milestone }),
          },
          error: {
            title: 'projects.notifications.milestoneCreated.errorTitle',
          },
        },
      },
    });
  }

  updateMilestone() {
    return mutationOptions({
      mutationFn: (payload: {
        project: ProjectDto;
        milestone: MilestoneDto;
        request: UpdateMilestoneDto;
      }) =>
        lastValueFrom(
          this.projectMilestonesApiService.update(
            payload.project.slug,
            payload.milestone.id,
            createPayload(payload.request)
          )
        ),
      meta: {
        notify: {
          success: {
            title: 'projects.notifications.milestoneUpdated.title',
            message: 'projects.notifications.milestoneUpdated.message',
            params: (
              _: unknown,
              { request }: { request: UpdateMilestoneDto }
            ) => ({ milestone: request }),
          },
          error: {
            title: 'projects.notifications.milestoneUpdated.errorTitle',
          },
        },
      },
      onSuccess: (_, { project }) => {
        this.queryClient.invalidateQueries({
          queryKey: PROJECT_MILESTONES_KEYS.milestones(project.slug),
        });
      },
    });
  }

  finishMilestone() {
    return this.closeMilestone(true, 'milestoneFinished');
  }

  reopenMilestone() {
    return this.closeMilestone(false, 'milestoneReopened');
  }

  deleteMilestone() {
    return mutationOptions({
      mutationFn: (payload: { project: ProjectDto; milestone: MilestoneDto }) =>
        lastValueFrom(
          this.projectMilestonesApiService.delete(
            payload.project.slug,
            payload.milestone.id
          )
        ),
      meta: {
        notify: {
          success: {
            title: 'projects.notifications.milestoneDeleted.title',
            message: 'projects.notifications.milestoneDeleted.message',
            params: (
              _: unknown,
              { milestone }: { milestone: MilestoneDto }
            ) => ({ milestone }),
          },
          error: {
            title: 'projects.notifications.milestoneDeleted.errorTitle',
          },
        },
      },
      onSuccess: (_, { project }) => {
        this.queryClient.invalidateQueries({
          queryKey: PROJECT_MILESTONES_KEYS.milestones(project.slug),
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
      meta: {
        notify: {
          success: {
            title: 'projects.notifications.workflowCreated.title',
            message: 'projects.notifications.workflowCreated.message',
            params: (workflow: WorkflowDto) => ({ workflow }),
          },
          error: { title: 'projects.notifications.workflowCreated.errorTitle' },
        },
      },
      onSuccess: (_, { projectSlug }) => {
        this.queryClient.invalidateQueries({
          queryKey: WORKFLOWS_KEYS.criteria({}),
        });
        if (projectSlug) {
          this.queryClient.invalidateQueries({
            queryKey: PROJECTS_KEYS.project(projectSlug),
          });
        }
      },
    });
  }

  /**
   * Uploads an attachment to the project or, if `businessId` is given, to the
   * issue of the project.
   */
  uploadAttachment() {
    return mutationOptions({
      mutationFn: ({
        projectSlug,
        businessId,
        file,
        displayName,
      }: {
        projectSlug: string;
        businessId?: string;
        file: File;
        displayName?: string;
      }) =>
        lastValueFrom(
          businessId
            ? this.projectAttachmentsApiService.uploadForIssue(
                projectSlug,
                businessId,
                file,
                displayName
              )
            : this.projectAttachmentsApiService.upload(
                projectSlug,
                file,
                displayName
              )
        ),
      meta: {
        notify: {
          success: {
            title: 'projects.notifications.attachmentUploaded.title',
            message: 'projects.notifications.attachmentUploaded.message',
            params: (attachment: ProjectAttachmentDto) => ({ attachment }),
          },
          error: {
            title: 'projects.notifications.attachmentUploaded.errorTitle',
          },
        },
      },
      onSuccess: (_, { projectSlug, businessId }) => {
        this.queryClient.invalidateQueries({
          queryKey: this.attachmentsKey(projectSlug, businessId),
        });
      },
    });
  }

  /**
   * Deletes an attachment of the project or, if `businessId` is given, of the
   * issue of the project.
   */
  deleteAttachment() {
    return mutationOptions({
      mutationFn: ({
        projectSlug,
        businessId,
        attachment,
      }: {
        projectSlug: string;
        businessId?: string;
        attachment: ProjectAttachmentDto;
      }) =>
        lastValueFrom(
          businessId
            ? this.projectAttachmentsApiService.removeForIssue(
                projectSlug,
                businessId,
                attachment.id
              )
            : this.projectAttachmentsApiService.remove(
                projectSlug,
                attachment.id
              )
        ),
      meta: {
        notify: {
          success: {
            title: 'projects.notifications.attachmentDeleted.title',
            message: 'projects.notifications.attachmentDeleted.message',
            params: (
              _: unknown,
              { attachment }: { attachment: ProjectAttachmentDto }
            ) => ({ attachment }),
          },
          error: {
            title: 'projects.notifications.attachmentDeleted.errorTitle',
          },
        },
      },
      onSuccess: (_, { projectSlug, businessId }) => {
        this.queryClient.invalidateQueries({
          queryKey: this.attachmentsKey(projectSlug, businessId),
        });
      },
    });
  }

  /**
   * Sets the closed flag of a milestone; the other fields are kept.
   *
   * @param notification key of the notifications below `projects.notifications`
   */
  private closeMilestone(closed: boolean, notification: string) {
    return mutationOptions({
      mutationFn: (payload: { project: ProjectDto; milestone: MilestoneDto }) =>
        lastValueFrom(
          this.projectMilestonesApiService.update(
            payload.project.slug,
            payload.milestone.id,
            createPayload({ closed })
          )
        ),
      meta: {
        notify: {
          success: {
            title: `projects.notifications.${notification}.title`,
            message: `projects.notifications.${notification}.message`,
            params: (
              _: unknown,
              { milestone }: { milestone: MilestoneDto }
            ) => ({ milestone }),
          },
          error: {
            title: `projects.notifications.${notification}.errorTitle`,
          },
        },
      },
      onSuccess: (_, { project }) => {
        this.queryClient.invalidateQueries({
          queryKey: PROJECT_MILESTONES_KEYS.milestones(project.slug),
        });
      },
    });
  }

  private attachmentsKey(projectSlug: string, businessId?: string) {
    return businessId
      ? PROJECT_ATTACHMENTS_KEYS.issue(projectSlug, businessId)
      : PROJECT_ATTACHMENTS_KEYS.project(projectSlug);
  }
}
