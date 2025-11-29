import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { isTypingInForm } from '@eam-js/components/hotkeys';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { UpdateIssueDto } from '@eam-js/projects/api';
import { truthy } from '@eam-js/utilities/rxjs';
import { IssueActivity } from './ui/issue-activity';
import { IssueDates } from './ui/issue-dates';
import { IssueDetails } from './ui/issue-details';
import { IssuePersons } from './ui/issue-persons';
import { ViewIssueSkeleton } from './ui/view-issue-skeleton';
import { ViewIssueStore } from './view-issue-store';

@Component({
  selector: 'view-issue',
  imports: [
    RouterModule,
    MatButton,
    MatCardModule,
    MatIcon,
    TranslocoDirective,
    ApiErrorBox,
    HeadingActionsPortalComponent,
    SkeletonDirective,
    IssueActivity,
    IssueDetails,
    ViewIssueSkeleton,
    IssuePersons,
    IssueDates,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <eamx-heading-actions-portal id="projects-shell-title__portal">
        <h1 class="flex gap-2">
          <a
            *eamxSkeleton="issueQuery.isLoading(); width: '200px'"
            [routerLink]="['/projects', issueQuery.data()?.project?.slug]"
          >
            {{ issueQuery.data()?.project?.title }}
          </a>
          <span>/</span>
          <span *eamxSkeleton="issueQuery.isLoading(); width: '200px'">
            {{ issueQuery.data()?.businessId }}: {{ issueQuery.data()?.title }}
          </span>
        </h1>
      </eamx-heading-actions-portal>

      <eamx-heading-actions-portal id="projects-shell-actions__portal">
        <button
          *eamxSkeleton="issueQuery.isLoading(); type: 'eamx-btn'"
          mat-stroked-button
          (click)="onDeleteIssue($event)"
        >
          <mat-icon>delete</mat-icon> {{ t('deleteIssue') }}
        </button>
      </eamx-heading-actions-portal>

      @if (issueQuery.isError()) {
        <eamx-api-error-box [query]="issueQuery" />
      } @else if (issueQuery.isLoading()) {
        <view-issue-skeleton />
      } @else if (issueQuery.isSuccess()) {
        @let issue = issueQuery.data();
        <div class="grid grid-cols-12 gap-4">
          <div class="col-span-9 flex flex-col gap-4">
            <issue-details [issue]="issue" (update)="onIssueUpdate($event)" />

            <issue-activity />
          </div>

          <div class="col-span-3 flex flex-col gap-4">
            <issue-persons
              [issue]="issue"
              (updateAssignee)="onUpdateAssignee($event)"
            />

            <issue-dates [issue]="issue" />
          </div>
        </div>
      }
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ViewIssueStore],
  host: {
    '(document:keydown.d)': 'onDeleteIssue($event)',
  },
})
export class ViewIssue {
  private readonly store = inject(ViewIssueStore);
  private readonly confirmationSvc = inject(ConfirmationService);
  private readonly dialogService = inject(MatDialog);

  protected readonly issueQuery = this.store.issueQuery;

  onUpdateAssignee(id: string) {
    this.store.updateIssueMutation.mutate({ payload: { assignee: id } });
  }

  onIssueUpdate(update: UpdateIssueDto) {
    this.store.updateIssueMutation.mutate({ payload: update });
  }

  onDeleteIssue($event: Event): boolean {
    if (isTypingInForm($event)) {
      return true;
    }

    if (this.dialogService.openDialogs.length > 0) {
      return true;
    }

    if (!this.issueQuery.isSuccess()) {
      return true;
    }

    const issue = this.issueQuery.data();
    this.confirmationSvc
      .open({
        title: 'Delete Issue',
        message: `Are you sure you want to delete the issue '${issue.title}'?`,
      })
      .pipe(truthy())
      .subscribe(() => this.store.deleteMutation.mutate());
    return false;
  }
}
