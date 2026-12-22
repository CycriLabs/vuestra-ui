import { HttpContext } from '@angular/common/http';
import { computed, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { includesPermission } from '@vuestra/access/api';
import { PermissionsService } from '@vuestra/access/data-access';
import { createPayload } from '@vuestra/backend/api';
import { ToastService } from '@vuestra/components/toast';
import { ViewState } from '@vuestra/components/view-container';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
  REDIRECT_ON_404,
} from '@vuestra/core/http';
import {
  CreateIssueRelationshipDto,
  DeleteIssueRelationshipDto,
  IssueRevisionDto,
  UpdateIssueDto,
} from '@vuestra/projects/api';
import {
  ISSUE_ACTIVITY_KEYS,
  ISSUE_COMMENTS_KEYS,
  ISSUE_RELATIONSHIPS_KEYS,
  IssueCommentsApiService,
  IssueRelationshipsApiService,
  IssueRevisionsApiService,
  ISSUES_KEYS,
  IssuesApiService,
  PROJECT_COMMENTS_KEYS,
  PROJECT_ISSUES_KEYS,
  PROJECT_SPRINTS_KEYS,
  ProjectIssuesApiService,
  ProjectSprintsApiService,
  ProjectsRepository,
} from '@vuestra/projects/data-access';
import { PersonsRepository } from '@vuestra/persons/data-access';
import { personName } from '@vuestra/projects/shared';
import { TimeLogsRepository } from '@vuestra/time-logs/data-access';
import { injectParams } from '@vuestra/utilities/inject';
import { lastValueFrom } from 'rxjs';
import { PATH_PARAM_BUSINESS_ID, PATH_PARAM_PROJECT_SLUG } from '../routes';

export class ViewIssueStore {
  private readonly permissions = inject(PermissionsService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toastService = inject(ToastService);
  private readonly queryClient = inject(QueryClient);
  private readonly projectIssuesApiService = inject(ProjectIssuesApiService);
  private readonly issuesApiService = inject(IssuesApiService);
  private readonly issueRelationshipsApiService = inject(
    IssueRelationshipsApiService
  );
  private readonly issueRevisionsApiService = inject(IssueRevisionsApiService);
  private readonly issueCommentsApiService = inject(IssueCommentsApiService);
  private readonly timeLogsRepository = inject(TimeLogsRepository);
  private readonly projectsRepository = inject(ProjectsRepository);
  private readonly sprintsApiService = inject(ProjectSprintsApiService);
  private readonly personsRepository = inject(PersonsRepository);

  // the slug is a param of the parent route, which groups the project views
  private readonly projectSlug = injectParams.global<string>(
    PATH_PARAM_PROJECT_SLUG,
    { required: true }
  );
  private readonly businessId = injectParams<string>(PATH_PARAM_BUSINESS_ID, {
    required: true,
  });

  readonly issueQuery = injectQuery(() => ({
    queryKey: PROJECT_ISSUES_KEYS.issue(this.projectSlug(), this.businessId()),
    queryFn: () =>
      lastValueFrom(
        this.projectIssuesApiService.readOne(
          this.projectSlug(),
          this.businessId(),
          {
            context: new HttpContext().set(REDIRECT_ON_404, true),
          }
        )
      ),
  }));

  /** The project of the issue only has the permission if loaded itself. */
  private readonly projectQuery = injectQuery(() =>
    this.projectsRepository.project(this.projectSlug())
  );
  /** Whether the user may change the issue, which the project decides. */
  readonly canEdit = computed(() =>
    includesPermission(this.projectQuery.data()?.myPermission, 'WRITE')
  );
  /** Whether the issue, or what the user may do with it, isn't known yet. */
  readonly loading = computed(
    () => this.issueQuery.isLoading() || this.projectQuery.isLoading()
  );
  readonly canCreateIssues = computed(
    () => this.canEdit() && this.permissions.has('issues.create')
  );

  private readonly creatorQuery = injectQuery(() => {
    const creator = this.issueQuery.data()?.creator ?? '';
    return { ...this.personsRepository.person(creator), enabled: !!creator };
  });
  /** Full name of the creator, or the ID while it's unknown. */
  readonly creatorName = computed(() => {
    const person = this.creatorQuery.data();
    return person ? personName(person) : this.issueQuery.data()?.creator;
  });

  /** The sprint of the issue, shown read-only in the details. */
  readonly sprintQuery = injectQuery(() => {
    const sprintId = this.issueQuery.data()?.sprintId ?? '';
    return {
      queryKey: PROJECT_SPRINTS_KEYS.sprint(this.projectSlug(), sprintId),
      queryFn: () =>
        lastValueFrom(
          this.sprintsApiService.readOne(this.projectSlug(), sprintId)
        ),
      enabled: !!sprintId,
    };
  });

  private readonly id = computed(() => this.issueQuery.data()?.id);
  private readonly parentId = computed(() => this.issueQuery.data()?.parentId);

  readonly issueParentQuery = injectQuery(() => ({
    queryKey: ISSUES_KEYS.issue(this.parentId()!),
    queryFn: () =>
      lastValueFrom(this.issuesApiService.readOne(this.parentId()!)),
    enabled: !!this.parentId(),
  }));

  private readonly workflowId = computed(
    () => this.issueQuery.data()?.project?.workflowId
  );

  readonly workflowQuery = injectQuery(() =>
    this.projectsRepository.workflow(this.workflowId()!)
  );

  readonly issueChildrenQuery = injectQuery(() => ({
    queryKey: ISSUES_KEYS.children(this.id()!, {}),
    queryFn: () =>
      lastValueFrom(this.issuesApiService.readChildren(this.id()!, {})),
    enabled: !!this.id(),
  }));

  readonly updateIssueMutation = injectMutation(() => ({
    mutationFn: ({ payload }: { payload: UpdateIssueDto }) =>
      lastValueFrom(
        this.projectIssuesApiService.update(
          this.projectSlug(),
          this.businessId(),
          createPayload(payload)
        )
      ),
    onSuccess: () => {
      this.issueQuery.refetch();
      this.issueActivity.refetch();
    },
    onError: (error: ApiError) => {
      this.toastService.error({
        title: 'Update Issue',
        message: `The issue could not be updated: ${error.message}`,
      });
    },
  }));

  readonly issueRelationshipsQuery = injectQuery(() => ({
    queryKey: ISSUE_RELATIONSHIPS_KEYS.relationships(
      this.projectSlug(),
      this.businessId()
    ),
    queryFn: () =>
      lastValueFrom(
        this.issueRelationshipsApiService.read(
          this.projectSlug(),
          this.businessId()
        )
      ),
    enabled: this.issueQuery.isSuccess(),
  }));

  readonly issueActivity = injectQuery(() => ({
    queryKey: ISSUE_ACTIVITY_KEYS.revisions(
      this.projectSlug(),
      this.businessId()
    ),
    queryFn: () =>
      lastValueFrom(
        this.issueRevisionsApiService.read(
          this.projectSlug(),
          this.businessId()
        )
      ),
    enabled: this.issueQuery.isSuccess(),
  }));

  readonly issueHistoryView = computed<ViewState<IssueRevisionDto[]>>(() => ({
    loaded: this.issueActivity.isFetched(),
    loading: this.issueActivity.isLoading(),
    error: this.issueActivity.error()?.message,
    data: this.issueActivity.data()?.data || [],
  }));

  readonly commentsQuery = injectQuery(() => ({
    queryKey: ISSUE_COMMENTS_KEYS.issue(this.projectSlug(), this.businessId()),
    queryFn: () =>
      lastValueFrom(
        this.issueCommentsApiService.read(
          this.projectSlug(),
          this.businessId(),
          {
            $sort: ['created,desc'],
          }
        )
      ),
    enabled: this.issueQuery.isSuccess(),
  }));

  readonly commentMutation = injectMutation(() => ({
    mutationFn: (content: string) =>
      lastValueFrom(
        this.issueCommentsApiService.create(
          this.projectSlug(),
          this.businessId(),
          createPayload({
            businessType: 'issue',
            businessIdentifier: this.businessId(),
            content,
          })
        )
      ),
    onSuccess: () => {
      this.toastService.success({
        message: 'Comment created successfully',
      });
      this.queryClient.invalidateQueries({
        queryKey: ISSUE_COMMENTS_KEYS.issue(
          this.projectSlug(),
          this.businessId()
        ),
      });
      this.queryClient.invalidateQueries({
        queryKey: PROJECT_COMMENTS_KEYS.comments(this.projectSlug()),
      });
    },
  }));

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: () =>
      lastValueFrom(
        this.projectIssuesApiService.delete(
          this.projectSlug(),
          this.businessId()
        )
      ),
    onSuccess: () => this.issueDeleted(),
    onError: (error: ApiError) => {
      this.toastService.error({
        title: 'Delete Issue',
        message: `The issue could not be deleted: ${error.message}`,
      });
    },
  }));

  readonly addIssueRelationshipsMutation = injectMutation(() => ({
    mutationFn: ({ payload }: { payload: CreateIssueRelationshipDto }) =>
      lastValueFrom(
        this.issueRelationshipsApiService.create(
          this.projectSlug(),
          this.businessId(),
          createPayload(payload)
        )
      ),
    onSuccess: () => this.relationshipsUpdated(),
  }));

  readonly removeIssueRelationshipsMutation = injectMutation(() => ({
    mutationFn: ({ payload }: { payload: DeleteIssueRelationshipDto }) =>
      lastValueFrom(
        this.issueRelationshipsApiService.remove(
          this.projectSlug(),
          this.businessId(),
          createPayload(payload)
        )
      ),
    onSuccess: () => this.relationshipsUpdated(),
  }));

  readonly timeLogsSummaryQuery = injectQuery(() =>
    this.timeLogsRepository.readTimeLogsSummaryByEntity({
      businessModule: 'PROJECTS',
      businessType: 'ISSUE',
      businessIdentifier: this.businessId(),
    })
  );

  readonly timeLogsQuery = injectQuery(() =>
    this.timeLogsRepository.readTimeLogs({
      businessModule: 'PROJECTS',
      businessType: 'ISSUE',
      businessIdentifier: this.businessId(),
    })
  );

  private issueDeleted() {
    this.toastService.success({
      title: 'Delete Issue',
      message: 'The issue was deleted successfully.',
    });
    this.goToOverview();
  }

  private relationshipsUpdated() {
    this.issueRelationshipsQuery.refetch();
  }

  private goToOverview() {
    this.router.navigate(['..'], { relativeTo: this.route });
  }
}
