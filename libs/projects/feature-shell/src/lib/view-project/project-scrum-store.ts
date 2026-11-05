import { computed, inject, linkedSignal } from '@angular/core';
import { createPayload } from '@vuestra/backend/api';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import {
  PROJECT_ISSUES_KEYS,
  PROJECT_SPRINTS_KEYS,
  ProjectIssuesApiService,
  PROJECTS_KEYS,
  ProjectsApiService,
  ProjectSprintsApiService,
  ProjectsRepository,
} from '@vuestra/projects/data-access';
import { lastValueFrom } from 'rxjs';
import {
  applyBacklogMove,
  BacklogMove,
  ScrumIssue,
  sortByRank,
} from './scrum-layout';
import { ViewProjectStore } from './view-project-store';

/** Issues of the backlog view are loaded at once, without paging. */
const MAX_ISSUES = 1000;

/** Move of an issue into another workflow state on the sprint board. */
export interface IssueStateChange {
  issue: Pick<ScrumIssue, 'businessId'>;
  workflowStateId: string;
}

/**
 * The open sprints of a Scrum project with their issues and the open issues of
 * the backlog, and the moves of issues. See `ProjectSprintActions` for the
 * commands of sprints.
 */
export class ProjectScrumStore {
  private readonly queryClient = inject(QueryClient);
  private readonly toastService = inject(ToastService);
  private readonly sprintsApiService = inject(ProjectSprintsApiService);
  private readonly projectIssuesApiService = inject(ProjectIssuesApiService);
  private readonly projectsApiService = inject(ProjectsApiService);
  private readonly projectsRepository = inject(ProjectsRepository);

  readonly projectQuery = inject(ViewProjectStore).projectQuery;

  readonly projectSlug = computed(() => this.projectQuery.data()?.slug ?? '');
  readonly scrumEnabled = computed(
    () => this.projectQuery.data()?.scrumEnabled ?? false
  );
  readonly workflowId = computed(() => this.projectQuery.data()?.workflowId);
  private readonly enabled = computed(
    () => !!this.projectSlug() && this.scrumEnabled()
  );

  /** The planned and active sprints. */
  readonly sprintsQuery = injectQuery(() => ({
    queryKey: [...PROJECT_SPRINTS_KEYS.sprints(this.projectSlug()), 'open'],
    queryFn: () =>
      lastValueFrom(
        this.sprintsApiService.read(this.projectSlug(), {
          state: ['PLANNED', 'ACTIVE'],
        })
      ),
    enabled: this.enabled(),
  }));

  readonly sprints = computed(() => this.sprintsQuery.data()?.data ?? []);
  readonly activeSprint = computed(() =>
    this.sprints().find(sprint => sprint.state === 'ACTIVE')
  );
  readonly plannedSprints = computed(() =>
    this.sprints().filter(sprint => sprint.state === 'PLANNED')
  );

  readonly workflowQuery = injectQuery(() => {
    const workflowId = this.workflowId() ?? '';
    return {
      ...this.projectsRepository.workflow(workflowId),
      enabled: this.enabled() && !!workflowId,
    };
  });

  /** IDs of the workflow states of the `DONE` category. */
  readonly doneStateIds = computed(
    () =>
      new Set(
        (this.workflowQuery.data()?.states ?? [])
          .filter(state => state.category === 'DONE')
          .map(state => state.id)
      )
  );

  /** All issues of the open sprints, also the done ones. */
  readonly sprintIssuesQuery = injectQuery(() => {
    const sprintIds = this.sprints().map(sprint => sprint.id);
    return {
      queryKey: [
        ...PROJECT_ISSUES_KEYS.issues(this.projectSlug()),
        'sprints',
        sprintIds,
      ],
      queryFn: () =>
        lastValueFrom(
          this.projectIssuesApiService.read(this.projectSlug(), {
            sprint: sprintIds,
            $sort: ['rank,asc'],
            $top: MAX_ISSUES,
          })
        ),
      enabled: this.enabled() && sprintIds.length > 0,
    };
  });

  /** The open issues without sprint. */
  readonly backlogQuery = injectQuery(() => ({
    queryKey: [...PROJECT_ISSUES_KEYS.issues(this.projectSlug()), 'backlog'],
    queryFn: () =>
      lastValueFrom(
        this.projectIssuesApiService.read(this.projectSlug(), {
          backlog: true,
          category: ['TODO', 'IN_PROGRESS'],
          $sort: ['rank,asc'],
          $top: MAX_ISSUES,
        })
      ),
    enabled: this.enabled(),
  }));

  readonly loading = computed(
    () =>
      this.sprintsQuery.isLoading() ||
      this.sprintIssuesQuery.isLoading() ||
      this.backlogQuery.isLoading()
  );
  /** The first query that failed, to show its error. */
  readonly failedQuery = computed(() => {
    if (this.sprintsQuery.isError()) {
      return this.sprintsQuery;
    }
    if (this.sprintIssuesQuery.isError()) {
      return this.sprintIssuesQuery;
    }
    return this.backlogQuery.isError() ? this.backlogQuery : null;
  });

  /** Issues of the open sprints and the backlog in rank order. */
  private readonly loadedIssues = computed<ScrumIssue[]>(() =>
    sortByRank([
      ...(this.sprintIssuesQuery.data()?.data ?? []),
      ...(this.backlogQuery.data()?.data ?? []),
    ])
  );

  /**
   * The loaded issues with the moves applied right away; replaced by the
   * reloaded issues once a move is saved, or reset if it fails.
   */
  readonly issues = linkedSignal(() => this.loadedIssues());

  readonly activeSprintIssues = computed(() => {
    const sprintId = this.activeSprint()?.id;
    return sprintId
      ? this.issues().filter(issue => issue.sprintId === sprintId)
      : [];
  });

  /** Members of the project, to show the assignees of the issues. */
  readonly assigneesQuery = injectQuery(() => ({
    queryKey: [...PROJECTS_KEYS.projectTeam(this.projectSlug()), 'all'],
    queryFn: () =>
      lastValueFrom(
        this.projectsApiService.getProjectAssignees(this.projectSlug())
      ),
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: this.enabled(),
  }));

  /** Display names of the assignees by person ID. */
  readonly assigneeNames = computed(
    () =>
      new Map(
        (this.assigneesQuery.data()?.data ?? []).map(person => [
          person.id,
          [person.firstName, person.lastName].filter(Boolean).join(' '),
        ])
      )
  );

  /**
   * Plans an issue into another sprint or the backlog, if it changed, and ranks
   * it next to its new neighbor. Settles once the issues are reloaded.
   */
  readonly moveIssueMutation = injectMutation(() => ({
    mutationFn: async (move: BacklogMove) => {
      const slug = this.projectSlug();
      if (move.from !== move.to) {
        await lastValueFrom(
          this.projectIssuesApiService.update(
            slug,
            move.issue.businessId,
            createPayload({ sprintId: move.to ?? '' })
          )
        );
      }
      if (move.rank) {
        await lastValueFrom(
          this.projectIssuesApiService.rank(
            slug,
            move.issue.businessId,
            createPayload(move.rank)
          )
        );
      }
    },
    onSettled: () => this.refreshIssues(),
    onError: (error: ApiError) => {
      this.issues.set(this.loadedIssues());
      this.moveFailed(error);
    },
  }));

  /**
   * Moves an issue into another workflow state. Settles once the issues are
   * reloaded, which shows the issue in its actual state also if the move
   * failed.
   */
  readonly changeStateMutation = injectMutation(() => ({
    mutationFn: ({ issue, workflowStateId }: IssueStateChange) =>
      lastValueFrom(
        this.projectIssuesApiService.update(
          this.projectSlug(),
          issue.businessId,
          createPayload({ workflowStateId })
        )
      ),
    onSettled: (_: unknown, __: ApiError | null, { issue }: IssueStateChange) =>
      Promise.all([
        this.queryClient.invalidateQueries({
          queryKey: PROJECT_ISSUES_KEYS.issue(
            this.projectSlug(),
            issue.businessId
          ),
        }),
        this.refreshIssues(),
      ]),
    onError: (error: ApiError) => this.moveFailed(error),
  }));

  readonly moving = computed(
    () =>
      this.moveIssueMutation.isPending() || this.changeStateMutation.isPending()
  );

  /** Shows a move in the backlog right away and saves it. */
  moveIssue(move: BacklogMove) {
    this.issues.update(issues => applyBacklogMove(issues, move));
    this.moveIssueMutation.mutate(move);
  }

  /** Reloads the sprints and their issues, e.g. after a sprint changed. */
  refreshSprints() {
    return Promise.all([
      this.queryClient.invalidateQueries({
        queryKey: PROJECT_SPRINTS_KEYS.sprints(this.projectSlug()),
      }),
      this.refreshIssues(),
    ]);
  }

  private refreshIssues() {
    return this.queryClient.invalidateQueries({
      queryKey: PROJECT_ISSUES_KEYS.issues(this.projectSlug()),
    });
  }

  private moveFailed(error: ApiError) {
    this.toastService.error({
      title: 'projects.notifications.issueMoved.errorTitle',
      message: error.message,
    });
  }
}
