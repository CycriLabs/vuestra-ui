import { computed, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PermissionsService } from '@vuestra/access/data-access';
import { createPayload } from '@vuestra/backend/api';
import { ToastService } from '@vuestra/components/toast';
import { ViewState } from '@vuestra/components/view-container';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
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
  ProjectIssuesApiService,
} from '@vuestra/projects/data-access';
import { PersonsRepository } from '@vuestra/persons/data-access';
import { personName } from '@vuestra/projects/shared';
import { TimeLogsRepository } from '@vuestra/time-logs/data-access';
import { injectParams } from '@vuestra/utilities/inject';
import { lastValueFrom } from 'rxjs';
import { PATH_PARAM_BUSINESS_ID, PATH_PARAM_PROJECT_SLUG } from '../routes';
import { issueStore } from './issue-store';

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
  private readonly personsRepository = inject(PersonsRepository);

  // the slug is a param of the parent route, which groups the project views
  private readonly projectSlug = injectParams.global<string>(
    PATH_PARAM_PROJECT_SLUG,
    { required: true }
  );
  private readonly businessId = injectParams<string>(PATH_PARAM_BUSINESS_ID, {
    required: true,
  });

  private readonly issue = issueStore({
    projectSlug: this.projectSlug,
    businessId: this.businessId,
    redirectOnNotFound: true,
  });
  readonly issueQuery = this.issue.issueQuery;
  readonly canEdit = this.issue.canEdit;
  readonly loading = this.issue.loading;
  readonly sprintQuery = this.issue.sprintQuery;
  readonly workflowQuery = this.issue.workflowQuery;
  readonly timeLogsSummaryQuery = this.issue.timeLogsSummaryQuery;
  readonly loggedMinutes = this.issue.loggedMinutes;
  readonly updateIssueMutation = this.issue.updateIssueMutation;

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

  private readonly id = computed(() => this.issueQuery.data()?.id);
  private readonly parentId = computed(() => this.issueQuery.data()?.parentId);

  readonly issueParentQuery = injectQuery(() => ({
    queryKey: ISSUES_KEYS.issue(this.parentId()!),
    queryFn: () =>
      lastValueFrom(this.issuesApiService.readOne(this.parentId()!)),
    enabled: !!this.parentId(),
  }));

  readonly issueChildrenQuery = injectQuery(() => ({
    queryKey: ISSUES_KEYS.children(this.id()!, {}),
    queryFn: () =>
      lastValueFrom(this.issuesApiService.readChildren(this.id()!, {})),
    enabled: !!this.id(),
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

  readonly timeLogsQuery = injectQuery(() =>
    this.timeLogsRepository.readTimeLogs({
      businessModule: 'PROJECTS',
      businessType: 'ISSUE',
      businessIdentifier: this.businessId(),
    })
  );

  update(payload: UpdateIssueDto) {
    this.issue.update(payload);
  }

  openTimeLogDialog() {
    this.issue.openTimeLogDialog();
  }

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
