import {
  ChangeDetectionStrategy,
  Component,
  inject,
  Signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { HeadingModule } from '@eam-js/components/heading';
import { NotificationComponent } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { ToastService } from '@eam-js/components/toast';
import { HttpError } from '@eam-js/core/http';
import { IssueDto, ProjectDto } from '@eam-js/projects/api';
import {
  ProjectDetailsComponent,
  ProjectIssuesComponent,
} from '@eam-js/projects/ui';
import { defined, truthy } from '@eam-js/utilities/rxjs';
import { ProjectIssuesStore } from './project-issues.store';
import { ProjectStore } from './view-project.store';

@Component({
  selector: 'view-project',
  imports: [
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatIcon,
    BreadcrumbComponent,
    HeadingModule,
    NotificationComponent,
    SkeletonDirective,
    ProjectDetailsComponent,
    ProjectIssuesComponent,
  ],
  template: `
    @if (project.isError()) {
      <eamx-notification class="p-3" type="error">
        {{
          project.error().message ||
            'An error occurred while loading the project. Please try again later.'
        }}
      </eamx-notification>
    } @else {
      <eamx-heading>
        <eamx-heading-title>
          <span *eamxSkeleton="project.isLoading(); width: '200px'">
            {{ project.data()?.title }}
          </span>
        </eamx-heading-title>
        <eamx-breadcrumb />
        <eamx-heading-actions>
          <button
            *eamxSkeleton="project.isLoading(); type: 'eamx-btn'"
            disabled
            mat-stroked-button
            [routerLink]="['edit']"
          >
            <mat-icon>edit</mat-icon> Edit
          </button>
          <button
            *eamxSkeleton="project.isLoading(); type: 'eamx-btn'"
            mat-stroked-button
            [disabled]="!project.data()"
            (click)="onDelete(project.data()!)"
          >
            <mat-icon>delete</mat-icon> Delete
          </button>
          <button
            *eamxSkeleton="project.isLoading(); type: 'eamx-btn'"
            mat-stroked-button
            [disabled]="!project.data()"
            (click)="onCreateIssue(project.data()!)"
          >
            <mat-icon>add</mat-icon> Issue
          </button>
        </eamx-heading-actions>
      </eamx-heading>

      <div class="d-flex p-3 gap-3">
        <project-details
          class="flex-grow-2"
          [loading]="project.isLoading()"
          [project]="project.data()!"
        />

        <div class="flex-grow-1">
          <project-issues
            [error]="issuesError()"
            [issues]="issues()?.data || []"
            [loading]="issuesLoading()"
          />
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ProjectStore, ProjectIssuesStore],
})
export class ViewProjectComponent {
  private readonly projectStore = inject(ProjectStore);
  private readonly issuesStore = inject(ProjectIssuesStore);
  private readonly confirmationSvc = inject(ConfirmationService);
  private readonly dialogSvc = inject(MatDialog);
  private readonly toastService = inject(ToastService);

  protected readonly project = this.projectStore.project;
  protected readonly issues = this.issuesStore.issues.data;
  protected readonly issuesLoading = this.issuesStore.issues.isLoading;
  protected readonly issuesError = this.issuesStore.issues.error as Signal<
    HttpError | undefined
  >;

  onDelete(project: ProjectDto) {
    this.confirmationSvc
      .open({
        title: 'Delete Project',
        message: `Are you sure you want to delete the project '${project.title}'?`,
      })
      .pipe(truthy())
      .subscribe(() => this.projectStore.deleteMutation.mutate());
  }

  async onCreateIssue(project: ProjectDto) {
    const module = await import('@eam-js/projects/shared');
    this.dialogSvc
      .open(module.CreateIssueDialogComponent, {
        data: { project },
      })
      .afterClosed()
      .pipe(defined())
      .subscribe({
        next: (result: IssueDto) => {
          this.toastService.success({
            title: 'Issue Created',
            message: `The issue '${result.title}' was created successfully.`,
          });
          this.issuesStore.refetchIssues();
        },
      });
  }
}
