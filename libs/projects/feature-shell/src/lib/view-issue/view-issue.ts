import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@eam-js/components/attribute-list';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { isTypingInForm } from '@eam-js/components/hotkeys';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { PersonAvatarLazy, PersonPicker } from '@eam-js/persons/shared';
import { UpdateIssueDto } from '@eam-js/projects/api';
import { truthy } from '@eam-js/utilities/rxjs';
import { IssueActivity } from './ui/issue-activity';
import { IssueDetails } from './ui/issue-details';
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
    AttributeComponent,
    AttributeListComponent,
    DateTimeDisplayComponent,
    HeadingActionsPortalComponent,
    SkeletonDirective,
    PersonPicker,
    IssueActivity,
    IssueDetails,
    PersonAvatarLazy,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <eamx-heading-actions-portal id="projects-shell-title__portal">
        <h1 class="d-flex">
          <a
            *eamxSkeleton="issueQuery.isLoading(); width: '200px'"
            [routerLink]="['/projects', issueQuery.data()?.project?.slug]"
          >
            {{ issueQuery.data()?.project?.title }}
          </a>
          <span class="mx-2">/</span>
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
        Loading..
      } @else if (issueQuery.isSuccess()) {
        @let issue = issueQuery.data();
        <div class="grid grid-nogutter p-3">
          <div class="col-9 pr-3">
            <issue-details
              class="d-block mb-3"
              [issue]="issue"
              (update)="onIssueUpdate($event)"
            />

            <issue-activity />
          </div>

          <div class="col-3">
            <mat-card class="mb-3">
              <mat-card-header>
                <mat-card-title>{{ t('people') }}</mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <eamx-attribute-list>
                  <eamx-attribute [key]="t('assignee')">
                    <person-picker
                      showInfo="true"
                      [personId]="issue.assignee"
                      (selected)="onUpdateAssignee($event)"
                    />
                  </eamx-attribute>
                  <eamx-attribute [key]="t('creator')">
                    <person-avatar-lazy
                      cardTrigger="hover"
                      showInfo="true"
                      [personId]="issue.creator"
                    />
                  </eamx-attribute>
                </eamx-attribute-list>
              </mat-card-content>
            </mat-card>

            <mat-card>
              <mat-card-header>
                <mat-card-title>{{ t('dates') }}</mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <eamx-attribute-list>
                  <eamx-attribute [key]="t('created')">
                    <eamx-date-time [date]="issue.created" />
                  </eamx-attribute>
                  <eamx-attribute [key]="t('updated')">
                    <eamx-date-time [date]="issue.updated" />
                  </eamx-attribute>
                  <eamx-attribute [key]="t('startDate')">
                    <eamx-date-time [date]="issue.startDate" />
                  </eamx-attribute>
                  <eamx-attribute [key]="t('dueDate')">
                    <eamx-date-time [date]="issue.dueDate" />
                  </eamx-attribute>
                </eamx-attribute-list>
              </mat-card-content>
            </mat-card>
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

  onUpdateAssignee({ id }: { id: string }) {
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
