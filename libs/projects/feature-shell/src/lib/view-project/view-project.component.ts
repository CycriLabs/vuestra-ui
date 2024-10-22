import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import {
  ConfirmationDialogComponent,
  ConfirmationService,
} from '@eam-js/components/confirmation-dialog';
import { HeadingModule } from '@eam-js/components/heading';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { ToastModule, ToastService } from '@eam-js/components/toast';
import { IssueDto, ProjectDto } from '@eam-js/projects/api';
import {
  ProjectDescriptionComponent,
  ProjectDetailsComponent,
} from '@eam-js/projects/ui';
import { defined, truthy } from '@eam-js/utilities/rxjs';
import { LetDirective } from '@ngrx/component';
import { ViewProjectStore } from './view-project.store';

@Component({
  standalone: true,
  imports: [
    RouterModule,
    LetDirective,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    BreadcrumbComponent,
    ConfirmationDialogComponent,
    HeadingModule,
    SkeletonDirective,
    ToastModule,
    ProjectDescriptionComponent,
    ProjectDetailsComponent,
  ],
  selector: 'view-project',
  templateUrl: './view-project.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ViewProjectStore],
})
export class ViewProjectComponent {
  #store = inject(ViewProjectStore);
  #confirmationSvc = inject(ConfirmationService);
  #dialogSvc = inject(MatDialog);
  #toastService = inject(ToastService);

  project = this.#store.project;
  loading = this.#store.isLoading;

  onDelete(project: ProjectDto) {
    this.#confirmationSvc
      .open({
        title: 'Delete Project',
        message: `Are you sure you want to delete the project '${project.title}'?`,
      })
      .pipe(truthy())
      .subscribe(() => this.#store.deleteProject());
  }

  async onCreateIssue(project: ProjectDto) {
    const module = await import('@eam-js/projects/shared');
    this.#dialogSvc
      .open(module.CreateIssueDialogComponent, {
        data: { project },
      })
      .afterClosed()
      .pipe(defined())
      .subscribe({
        next: (result: IssueDto) =>
          this.#toastService.success({
            title: 'Issue Created',
            message: `The issue '${result.title}' was created successfully.`,
          }),
      });
  }
}
