import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { ProjectDetails, ProjectIssues } from '@eam-js/projects/ui';
import { ViewProjectStore } from './view-project-store';

@Component({
  selector: 'view-project',
  imports: [
    RouterLink,
    MatButton,
    MatCardModule,
    MatDialogModule,
    MatIcon,
    TranslocoDirective,
    HeadingActionsPortalComponent,
    ApiErrorBox,
    SkeletonDirective,
    ProjectDetails,
    ProjectIssues,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewProject'">
      <eamx-heading-actions-portal
        clear="true"
        id="projects-shell-title__portal"
      >
        <div
          *eamxSkeleton="projectQuery.isLoading(); width: '200px'"
          class="d-flex mat-h2 my-2"
        >
          {{ projectQuery.data()?.title }}
        </div>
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

      <div class="d-flex gap-3">
        <div class="flex-grow-2">
          @if (projectQuery.isError()) {
            <eamx-api-error-box [query]="projectQuery" />
          } @else if (projectQuery.isLoading()) {
            <div *eamxSkeleton="true; height: '200px'"></div>
          } @else if (projectQuery.isSuccess()) {
            <project-details [project]="projectQuery.data()" />
          }
        </div>

        <div class="flex-grow-1">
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
    if ($event.target instanceof HTMLInputElement) {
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
    if ($event.target instanceof HTMLInputElement) {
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
