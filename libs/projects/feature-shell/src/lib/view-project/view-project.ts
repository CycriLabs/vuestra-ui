import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { RouterLink } from '@angular/router';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { isTypingInForm } from '@eam-js/components/hotkeys';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { ProjectIssues } from '@eam-js/projects/ui';
import { ProjectDetails } from './project-details';
import { ProjectMilestones } from './project-milestones';
import { ViewProjectStore } from './view-project-store';

@Component({
  selector: 'view-project',
  imports: [
    RouterLink,
    MatButton,
    MatCardModule,
    MatDialogModule,
    MatIcon,
    MatTabsModule,
    TranslocoDirective,
    HeadingActionsPortalComponent,
    ApiErrorBox,
    SkeletonDirective,
    ProjectDetails,
    ProjectIssues,
    ProjectMilestones,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewProject'">
      <eamx-heading-actions-portal id="projects-shell-title__portal">
        <h1 *eamxSkeleton="projectQuery.isLoading(); width: '200px'">
          {{ projectQuery.data()?.title }}
        </h1>
      </eamx-heading-actions-portal>

      <eamx-heading-actions-portal id="projects-shell-actions__portal">
        @let loading = projectQuery.isLoading();
        <button
          *eamxSkeleton="loading; type: 'eamx-btn'"
          disabled
          mat-stroked-button
          [routerLink]="['edit']"
        >
          <mat-icon>edit</mat-icon> {{ t('edit') }}
        </button>
        <button
          *eamxSkeleton="loading; type: 'eamx-btn'"
          mat-stroked-button
          [disabled]="projectQuery.isError()"
          (click)="onDeleteProject($event)"
        >
          <mat-icon>delete</mat-icon> {{ t('delete') }}
        </button>
        <button
          *eamxSkeleton="loading; type: 'eamx-btn'"
          mat-stroked-button
          [disabled]="projectQuery.isError()"
          (click)="onCreateIssue($event)"
        >
          <mat-icon>add</mat-icon> {{ t('issue') }}
        </button>
      </eamx-heading-actions-portal>

      <div class="grid grid-cols-12 gap-4">
        <div class="col-span-9">
          <mat-tab-group mat-stretch-tabs="false">
            <mat-tab label="Details">
              <project-details class="block p-2" />
            </mat-tab>
            <mat-tab label="Milestones">
              <project-milestones class="block p-2" />
            </mat-tab>
          </mat-tab-group>
        </div>

        <div class="col-span-3">
          @if (issuesQuery.isError()) {
            <eamx-api-error-box [query]="issuesQuery" />
          } @else if (issuesQuery.isLoading()) {
            <div
              *eamxSkeleton="true; repeat: 4; className: 'mb-2'; height: '36px'"
            ></div>
          } @else if (issuesQuery.isSuccess()) {
            <project-issues
              [issues]="issuesQuery.data()"
              (create)="onCreateIssue($event)"
            />
          }
        </div>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ViewProjectStore],
  host: {
    '(document:keydown.c)': 'onCreateIssue($event)',
    '(document:keydown.d)': 'onDeleteProject($event)',
  },
})
export class ViewProject {
  private readonly store = inject(ViewProjectStore);

  protected readonly projectQuery = this.store.projectQuery;
  protected readonly issuesQuery = this.store.issuesQuery;

  onDeleteProject($event: Event) {
    if (isTypingInForm($event)) {
      return true;
    }

    const project = this.projectQuery.data();
    if (!project) {
      return true;
    }

    this.store.deleteProjectConfirmation(project);
    return false;
  }

  onCreateIssue($event: Event) {
    if (isTypingInForm($event)) {
      return true;
    }

    const project = this.projectQuery.data();
    if (!project) {
      return true;
    }

    this.store.openCreateIssueDialog(project);
    return false;
  }
}
