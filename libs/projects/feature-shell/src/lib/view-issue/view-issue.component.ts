import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@eam-js/components/attribute-list';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { HeadingModule } from '@eam-js/components/heading';
import { NotificationComponent } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { IssueDto } from '@eam-js/projects/api';
import { truthy } from '@eam-js/utilities/rxjs';
import { IssueActivityComponent } from './issue-activity/issue-activity.component';
import { IssueDetailsComponent } from './issue-details/issue-details.component';
import { ViewIssueStore } from './view-issue.store';

@Component({
  selector: 'view-issue',
  imports: [
    RouterModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    AttributeComponent,
    AttributeListComponent,
    BreadcrumbComponent,
    DateTimeDisplayComponent,
    HeadingModule,
    SkeletonDirective,
    IssueActivityComponent,
    IssueDetailsComponent,
    NotificationComponent,
  ],
  template: `
    @if (issue.isError()) {
      <eamx-notification class="p-3" type="error">
        {{
          issue.error().message ||
            'An error occurred while loading the issue. Please try again later.'
        }}
      </eamx-notification>
    } @else {
      <eamx-heading>
        <eamx-heading-title>
          <div class="d-flex">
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
        </eamx-heading-title>
        <eamx-breadcrumb />
        <eamx-heading-actions>
          <button
            *eamxSkeleton="issue.isLoading(); type: 'eamx-btn'"
            mat-stroked-button
            (click)="onDelete(issue.data())"
          >
            <mat-icon>delete</mat-icon> Delete
          </button>
        </eamx-heading-actions>
      </eamx-heading>

      <div class="grid grid-nogutter p-3">
        <div class="col-9 pr-3">
          <issue-details
            class="d-block mb-3"
            [issue]="issue.data()!"
            [loading]="issue.isLoading()"
          />

          <issue-activity />
        </div>

        <div class="col-3">
          <mat-card class="mb-3">
            <mat-card-header>
              <mat-card-title>People</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <eamx-attribute-list>
                <eamx-attribute key="Assignee">
                  <span *eamxSkeleton="issue.isLoading()">
                    {{ issue.data()?.assignee }}
                  </span>
                </eamx-attribute>
                <eamx-attribute key="Author">
                  <span *eamxSkeleton="issue.isLoading()">
                    {{ issue.data()?.creator }}
                  </span>
                </eamx-attribute>
              </eamx-attribute-list>
            </mat-card-content>
          </mat-card>

          <mat-card>
            <mat-card-header>
              <mat-card-title>Dates</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <eamx-attribute-list>
                <eamx-attribute key="Created">
                  <eamx-date-time
                    *eamxSkeleton="issue.isLoading()"
                    [date]="issue.data()?.created"
                  />
                </eamx-attribute>
                <eamx-attribute key="Updated">
                  <eamx-date-time
                    *eamxSkeleton="issue.isLoading()"
                    [date]="issue.data()?.updated"
                  />
                </eamx-attribute>
                <eamx-attribute key="Start Date">
                  <eamx-date-time
                    *eamxSkeleton="issue.isLoading()"
                    [date]="issue.data()?.startDate"
                  />
                </eamx-attribute>
                <eamx-attribute key="Due Date">
                  <eamx-date-time
                    *eamxSkeleton="issue.isLoading()"
                    [date]="issue.data()?.dueDate"
                  />
                </eamx-attribute>
              </eamx-attribute-list>
            </mat-card-content>
          </mat-card>
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ViewIssueStore],
})
export class ViewIssueComponent {
  private readonly store = inject(ViewIssueStore);
  private readonly confirmationSvc = inject(ConfirmationService);

  protected readonly issue = this.store.issue;

  onDelete(issue: IssueDto | null | undefined): void {
    if (!issue) {
      return;
    }

    this.confirmationSvc
      .open({
        title: 'Delete Issue',
        message: `Are you sure you want to delete the issue '${issue.title}'?`,
      })
      .pipe(truthy())
      .subscribe(() => this.store.deleteMutation.mutate());
  }
}
