import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EntityAttachments } from '@eam-js/attachments/shared';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { Dialog } from '@eam-js/components/dialog';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { isTypingInForm } from '@eam-js/components/hotkeys';
import { Icon } from '@eam-js/components/icon';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { UpdateIssueDto } from '@eam-js/projects/api';
import { truthy } from '@eam-js/utilities/rxjs';
import { mockAttachmentsAdapter } from '../attachments/mock-attachments-adapter';
import {
  CreateTimeLogDialog,
  CreateTimeLogDialogData,
} from '../dialogs/create-time-log-dialog';
import { IssueActivity } from './ui/issue-activity';
import { IssueChildren } from './ui/issue-children';
import { IssueDates } from './ui/issue-dates';
import { IssueDescription } from './ui/issue-description';
import { IssueDetails } from './ui/issue-details';
import { IssuePersons } from './ui/issue-persons';
import { IssueRelationships } from './ui/issue-relationships';
import { IssueTimeLogs } from './ui/issue-time-logs';
import { ViewIssueSkeleton } from './ui/view-issue-skeleton';
import { ViewIssueStore } from './view-issue-store';

@Component({
  selector: 'view-issue',
  imports: [
    RouterLink,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    CardImports,
    EntityAttachments,
    HeadingActionsPortalComponent,
    Icon,
    SkeletonDirective,
    IssueActivity,
    IssueDescription,
    IssueDetails,
    ViewIssueSkeleton,
    IssuePersons,
    IssueDates,
    IssueRelationships,
    IssueChildren,
    IssueTimeLogs,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <vx-heading-actions-portal id="projects-shell-title__portal">
        <h1 class="flex gap-2">
          <a
            *vxSkeleton="issueQuery.isLoading(); width: '200px'"
            [routerLink]="['/projects', issueQuery.data()?.project?.slug]"
          >
            {{ issueQuery.data()?.project?.title }}
          </a>
          @if (issueQuery.data()?.parentId) {
            <span>/</span>
            <a
              *vxSkeleton="issueParentQuery.isLoading(); width: '200px'"
              [routerLink]="[
                '/projects',
                issueParentQuery.data()?.project?.slug,
                'issues',
                issueParentQuery.data()?.businessId,
              ]"
            >
              {{ issueParentQuery.data()?.businessId }}
            </a>
          }
          <span>/</span>
          <span *vxSkeleton="issueQuery.isLoading(); width: '200px'">
            {{ issueQuery.data()?.businessId }}: {{ issueQuery.data()?.title }}
          </span>
        </h1>
      </vx-heading-actions-portal>

      <vx-heading-actions-portal id="projects-shell-actions__portal">
        <button
          *vxSkeleton="issueQuery.isLoading(); type: 'vx-btn'"
          variant="outline"
          vx-button
          (click)="onDeleteIssue($event)"
        >
          <vx-icon>delete</vx-icon> {{ t('deleteIssue') }}
        </button>
      </vx-heading-actions-portal>

      @if (issueQuery.isError()) {
        <vx-api-error-box [query]="issueQuery" />
      } @else if (issueQuery.isLoading()) {
        <view-issue-skeleton />
      } @else if (issueQuery.isSuccess()) {
        @let issue = issueQuery.data();
        <div class="grid grid-cols-12 gap-4">
          <div class="col-span-9 flex flex-col gap-4">
            <issue-description
              [issue]="issue"
              (updateDescription)="onUpdateDescription($event)"
            />

            <issue-children />

            <issue-relationships />

            <issue-activity />
          </div>

          <div class="col-span-3 flex flex-col gap-4">
            <issue-details
              [issue]="issue"
              [workflow]="workflowQuery.data()"
              (update)="onIssueUpdate($event)"
            />

            <issue-persons
              [issue]="issue"
              (updateAssignee)="onUpdateAssignee($event)"
            />

            <issue-dates
              [issue]="issue"
              (updateDueDate)="onUpdateDueDate($event)"
              (updateEstimation)="onUpdateEstimation($event)"
              (updateMilestone)="onUpdateMilestone($event)"
              (updateStartDate)="onUpdateStartDate($event)"
            />

            <issue-time-logs
              [estimated]="issue.estimation"
              [logged]="timeLogsSummaryQuery.data()?.data ?? []"
              (addTimeLog)="onAddTimeLog()"
            />

            @if (attachmentsAdapter(); as adapter) {
              <vx-card>
                <vx-card-header>
                  <vx-card-title>{{ t('attachments') }}</vx-card-title>
                </vx-card-header>
                <vx-card-content>
                  <entity-attachments [adapter]="adapter" />
                </vx-card-content>
              </vx-card>
            }
          </div>
        </div>
      }
    </ng-container>
  `,
  providers: [ViewIssueStore],
  host: {
    '(document:keydown.d)': 'onDeleteIssue($event)',
  },
})
export class ViewIssue {
  private readonly store = inject(ViewIssueStore);
  private readonly confirmationSvc = inject(ConfirmationService);
  private readonly dialogService = inject(Dialog);

  protected readonly issueQuery = this.store.issueQuery;
  protected readonly issueParentQuery = this.store.issueParentQuery;
  protected readonly timeLogsSummaryQuery = this.store.timeLogsSummaryQuery;
  protected readonly workflowQuery = this.store.workflowQuery;

  // TODO: back by the API, until then the attachments are only kept in memory
  protected readonly attachmentsAdapter = computed(() => {
    const issue = this.issueQuery.data();
    return issue
      ? mockAttachmentsAdapter(
          ['attachments', 'ISSUE', issue.id],
          issue.creator
        )
      : null;
  });

  onUpdateAssignee(id: string) {
    this.store.updateIssueMutation.mutate({ payload: { assignee: id } });
  }

  onUpdateStartDate(date: Date | null) {
    this.store.updateIssueMutation.mutate({
      payload: { startDate: date ? date.toISOString() : null },
    });
  }

  onUpdateDueDate(date: Date | null) {
    this.store.updateIssueMutation.mutate({
      payload: { dueDate: date ? date.toISOString() : null },
    });
  }

  onUpdateMilestone(id: string | undefined) {
    this.store.updateIssueMutation.mutate({ payload: { milestoneId: id } });
  }

  onUpdateEstimation(estimation: number | undefined) {
    this.store.updateIssueMutation.mutate({ payload: { estimation } });
  }

  onUpdateDescription(description: string) {
    this.store.updateIssueMutation.mutate({ payload: { description } });
  }

  onIssueUpdate(update: UpdateIssueDto) {
    this.store.updateIssueMutation.mutate({ payload: update });
  }

  onAddTimeLog() {
    if (!this.issueQuery.isSuccess()) {
      return;
    }

    this.dialogService
      .open<boolean, CreateTimeLogDialogData>(CreateTimeLogDialog, {
        data: {
          issue: this.issueQuery.data(),
        },
      })
      .closed.subscribe(result => {
        if (result) {
          this.store.timeLogsSummaryQuery.refetch();
        }
      });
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
