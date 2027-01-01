import { HttpContext } from '@angular/common/http';
import { computed, inject, Signal } from '@angular/core';
import { includesPermission } from '@vuestra/access/api';
import { createPayload } from '@vuestra/backend/api';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
  REDIRECT_ON_404,
} from '@vuestra/core/http';
import { UpdateIssueDto } from '@vuestra/projects/api';
import {
  ISSUE_ACTIVITY_KEYS,
  PROJECT_ISSUES_KEYS,
  PROJECT_KANBAN_BOARDS_KEYS,
  PROJECT_SPRINTS_KEYS,
  ProjectIssuesApiService,
  PROJECTS_KEYS,
  ProjectSprintsApiService,
  ProjectsRepository,
} from '@vuestra/projects/data-access';
import { TimeLogsRepository } from '@vuestra/time-logs/data-access';
import { lastValueFrom } from 'rxjs';
import {
  CreateTimeLogDialog,
  CreateTimeLogDialogData,
} from '../dialogs/create-time-log-dialog';

export interface IssueStoreOptions {
  projectSlug: Signal<string>;
  /** Key of the issue, e.g. `EAM-12`. */
  businessId: Signal<string>;
  /** Opens the page `/not-found` if the issue does not exist. */
  redirectOnNotFound?: boolean;
}

/**
 * An issue with the values of its details and the ways to change them, for
 * the page of the issue and the sidebar of the boards. Call in an injection
 * context.
 */
export function issueStore({
  projectSlug,
  businessId,
  redirectOnNotFound = false,
}: IssueStoreOptions) {
  const queryClient = inject(QueryClient);
  const toastService = inject(ToastService);
  const dialogService = inject(Dialog);
  const projectIssuesApiService = inject(ProjectIssuesApiService);
  const sprintsApiService = inject(ProjectSprintsApiService);
  const projectsRepository = inject(ProjectsRepository);
  const timeLogsRepository = inject(TimeLogsRepository);

  const issueQuery = injectQuery(() => ({
    queryKey: PROJECT_ISSUES_KEYS.issue(projectSlug(), businessId()),
    queryFn: () =>
      lastValueFrom(
        projectIssuesApiService.readOne(projectSlug(), businessId(), {
          context: new HttpContext().set(REDIRECT_ON_404, redirectOnNotFound),
        })
      ),
  }));

  /** The project of the issue only has the permission if loaded itself. */
  const projectQuery = injectQuery(() =>
    projectsRepository.project(projectSlug())
  );
  /** Whether the user may change the issue, which the project decides. */
  const canEdit = computed(() =>
    includesPermission(projectQuery.data()?.myPermission, 'WRITE')
  );
  /** Whether the issue, or what the user may do with it, isn't known yet. */
  const loading = computed(
    () => issueQuery.isLoading() || projectQuery.isLoading()
  );

  /** The sprint of the issue, shown read-only in the details. */
  const sprintQuery = injectQuery(() => {
    const sprintId = issueQuery.data()?.sprintId ?? '';
    return {
      queryKey: PROJECT_SPRINTS_KEYS.sprint(projectSlug(), sprintId),
      queryFn: () =>
        lastValueFrom(sprintsApiService.readOne(projectSlug(), sprintId)),
      enabled: !!sprintId,
    };
  });

  const workflowQuery = injectQuery(() =>
    projectsRepository.workflow(issueQuery.data()?.project?.workflowId ?? '')
  );

  const timeLogsSummaryQuery = injectQuery(() =>
    timeLogsRepository.readTimeLogsSummaryByEntity({
      businessModule: 'PROJECTS',
      businessType: 'ISSUE',
      businessIdentifier: businessId(),
    })
  );
  /** Sum of the logged time in minutes. */
  const loggedMinutes = computed(() =>
    (timeLogsSummaryQuery.data()?.data ?? []).reduce(
      (sum, log) => sum + log.totalDurationMinutes,
      0
    )
  );

  /** Saves changes and reloads the issue, its history and its cards. */
  const updateIssueMutation = injectMutation(() => ({
    mutationFn: async ({ payload }: { payload: UpdateIssueDto }) => {
      // another issue may be open once the change is saved
      const issue = { slug: projectSlug(), businessId: businessId() };
      await lastValueFrom(
        projectIssuesApiService.update(
          issue.slug,
          issue.businessId,
          createPayload(payload)
        )
      );
      return issue;
    },
    onSuccess: ({ slug, businessId }, { payload }) => {
      for (const queryKey of [
        // includes the issue itself
        PROJECT_ISSUES_KEYS.issues(slug),
        PROJECT_KANBAN_BOARDS_KEYS.boards(slug),
        ISSUE_ACTIVITY_KEYS.revisions(slug, businessId),
        // cards show the names of the people with issues in the project
        ...(payload.assignee ? [PROJECTS_KEYS.projectTeam(slug)] : []),
      ]) {
        queryClient.invalidateQueries({ queryKey });
      }
    },
    onError: (error: ApiError) => {
      toastService.error({
        title: 'projects.notifications.issueUpdated.errorTitle',
        message: error.message,
      });
    },
  }));

  return {
    issueQuery,
    canEdit,
    loading,
    sprintQuery,
    workflowQuery,
    timeLogsSummaryQuery,
    loggedMinutes,
    updateIssueMutation,
    update(payload: UpdateIssueDto) {
      updateIssueMutation.mutate({ payload });
    },
    /** Opens the dialog to log time on the issue. */
    openTimeLogDialog() {
      const issue = issueQuery.data();
      if (!issue || dialogService.openDialogs.length > 0) {
        return;
      }
      dialogService
        .open<boolean, CreateTimeLogDialogData>(CreateTimeLogDialog, {
          data: { issue },
        })
        .closed.subscribe(result => {
          if (result) {
            timeLogsSummaryQuery.refetch();
          }
        });
    },
  };
}
