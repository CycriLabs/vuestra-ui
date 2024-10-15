import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import {
  ConfirmationDialogComponent,
  ConfirmationService,
} from '@eam-js/components/confirmation-dialog';
import { HeadingModule } from '@eam-js/components/heading';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { ToastModule } from '@eam-js/components/toast';
import { ProjectDto } from '@eam-js/projects/api';
import {
  ProjectDescriptionComponent,
  ProjectDetailsComponent,
} from '@eam-js/projects/ui';
import { truthy } from '@eam-js/utilities/rxjs';
import { LetDirective } from '@ngrx/component';
import { ViewProjectStore } from './view-project.store';

@Component({
  standalone: true,
  imports: [
    CommonModule,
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
  project$ = this.store.project$;
  loading$ = this.store.loading$;

  constructor(
    private readonly store: ViewProjectStore,
    private readonly confirmationSvc: ConfirmationService
  ) {}

  onDelete(project: ProjectDto) {
    this.confirmationSvc
      .open({
        title: 'Delete Project',
        message: `Are you sure you want to delete the project '${project.title}'?`,
      })
      .pipe(truthy())
      .subscribe(() => this.store.delete$());
  }

  async onCreateIssue(project: ProjectDto) {
    this.store.createIssue(project);
  }
}
