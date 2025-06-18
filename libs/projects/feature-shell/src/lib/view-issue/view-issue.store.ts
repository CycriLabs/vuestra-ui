import { computed, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastService } from '@eam-js/components/toast';
import { ViewState } from '@eam-js/components/view-container';
import { HttpError, injectMutation, injectQuery } from '@eam-js/core/http';
import { IssueRevisionDto } from '@eam-js/projects/api';
import {
  PROJECT_ISSUES_KEYS,
  PROJECT_ISSUE_ACTIVITY_KEYS,
  ProjectIssueRevisionsApiService,
  ProjectIssuesApiService,
} from '@eam-js/projects/data-access';
import { injectParams } from '@eam-js/utilities/inject';
import { lastValueFrom } from 'rxjs';
import { PATH_PARAM_BUSINESS_ID, PATH_PARAM_PROJECT_SLUG } from '../routes';

export class ViewIssueStore {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toastService = inject(ToastService);
  private readonly projectIssuesApiService = inject(ProjectIssuesApiService);
  private readonly projectIssueRevisionsApiService = inject(
    ProjectIssueRevisionsApiService
  );

  private readonly projectSlug = injectParams(PATH_PARAM_PROJECT_SLUG);
  private readonly businessId = injectParams(PATH_PARAM_BUSINESS_ID);

  readonly issue = injectQuery(() => ({
    queryKey: PROJECT_ISSUES_KEYS.issue(
      this.projectSlug()!,
      this.businessId()!
    ),
    queryFn: () =>
      lastValueFrom(
        this.projectIssuesApiService.readOne(
          this.projectSlug()!,
          this.businessId()!,
          {
            join: [
              { field: 'creator' },
              { field: 'project' },
              { field: 'assignee' },
            ],
          }
        )
      ),
  }));

  readonly issueActivity = injectQuery(() => ({
    queryKey: PROJECT_ISSUE_ACTIVITY_KEYS.revisions(
      this.projectSlug()!,
      this.businessId()!
    ),
    queryFn: () =>
      lastValueFrom(
        this.projectIssueRevisionsApiService.read(
          this.projectSlug()!,
          this.businessId()!
        )
      ),
  }));

  readonly issueActivityView = computed<ViewState<IssueRevisionDto[]>>(() => ({
    loaded: this.issueActivity.isFetched(),
    loading: this.issueActivity.isLoading(),
    error: this.issueActivity.error()?.message,
    data: this.issueActivity.data()?.data || [],
  }));

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: () =>
      lastValueFrom(
        this.projectIssuesApiService.delete(
          this.projectSlug()!,
          this.businessId()!
        )
      ),
    onSuccess: () => this.issueDeleted(),
    onError: (error: HttpError) => {
      this.toastService.error({
        title: 'Remove Issue',
        message: `The issue could not be deleted: ${error.message}`,
      });
    },
  }));

  private issueDeleted() {
    this.toastService.success({
      title: 'Delete Issue',
      message: 'The issue was deleted successfully.',
    });
    this.goToOverview();
  }

  private goToOverview() {
    this.router.navigate(['..'], { relativeTo: this.route });
  }
}
