import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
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
import { NotificationComponent } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { truthy } from '@eam-js/utilities/rxjs';
import { IssueActivity } from './ui/issue-activity';
import { IssueDetails } from './ui/issue-details';
import { ViewIssueStore } from './view-issue-store';

@Component({
  selector: 'view-issue',
  imports: [
    RouterModule,
    MatButtonModule,
    MatCardModule,
    MatIcon,
    TranslocoDirective,
    AttributeComponent,
    AttributeListComponent,
    DateTimeDisplayComponent,
    HeadingActionsPortalComponent,
    SkeletonDirective,
    IssueActivity,
    IssueDetails,
    NotificationComponent,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <eamx-heading-actions-portal
        clear="true"
        id="projects-shell-title__portal"
      >
        <div class="d-flex mat-h2 my-2">
          <a
            *eamxSkeleton="issue.isLoading(); width: '200px'"
            [routerLink]="['/projects', issue.data()?.project?.slug]"
          >
            {{ issue.data()?.project?.title }}
          </a>
          <span class="mx-2">/</span>
          <span *eamxSkeleton="issue.isLoading(); width: '200px'">
            {{ issue.data()?.businessId }}: {{ issue.data()?.title }}
          </span>
        </div>
      </eamx-heading-actions-portal>

      <eamx-heading-actions-portal id="projects-shell-actions__portal">
        <button
          *eamxSkeleton="issue.isLoading(); type: 'eamx-btn'"
          mat-stroked-button
          (click)="onDeleteIssue($event)"
        >
          <mat-icon>delete</mat-icon> {{ t('deleteIssue') }}
        </button>
      </eamx-heading-actions-portal>

      @if (issue.isError()) {
        <eamx-notification class="p-3" type="error">
          {{ issue.error().message }}
        </eamx-notification>
      } @else if (issue.isLoading()) {
        Loading..
      } @else if (issue.isSuccess()) {
        <div class="grid grid-nogutter p-3">
          <div class="col-9 pr-3">
            <issue-details class="d-block mb-3" [issue]="issue.data()" />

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
                    <span>
                      {{ issue.data().assignee }}
                    </span>
                  </eamx-attribute>
                  <eamx-attribute [key]="t('creator')">
                    <span>
                      {{ issue.data().creator }}
                    </span>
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
                    <eamx-date-time [date]="issue.data().created" />
                  </eamx-attribute>
                  <eamx-attribute [key]="t('updated')">
                    <eamx-date-time [date]="issue.data().updated" />
                  </eamx-attribute>
                  <eamx-attribute [key]="t('startDate')">
                    <eamx-date-time [date]="issue.data().startDate" />
                  </eamx-attribute>
                  <eamx-attribute [key]="t('dueDate')">
                    <eamx-date-time [date]="issue.data().dueDate" />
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

  protected readonly issue = this.store.issue;

  onDeleteIssue($event: Event): boolean {
    if (isTypingInForm($event)) {
      return true;
    }

    if (!this.issue.isSuccess()) {
      return true;
    }

    const issue = this.issue.data();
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
