import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import {
  ConfirmationDialogComponent,
  ConfirmationDialogData,
} from '@eam-js/components/confirmation-dialog';
import { HeadingModule } from '@eam-js/components/heading';
import { TranslocoPipe } from '@eam-js/core/i18n';
import { ProjectDto } from '@eam-js/projects/api';
import { ProjectListComponent } from '@eam-js/projects/ui';
import { filter } from 'rxjs';
import { ProjectsStore } from './project-overview.store';
import { ProjectSearchComponent } from './project-search/project-search.component';

@Component({
  selector: 'project-overview',
  imports: [
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatDialogModule,
    MatIcon,
    BreadcrumbComponent,
    HeadingModule,
    ProjectSearchComponent,
    ProjectListComponent,
    TranslocoPipe,
  ],
  template: `
    <eamx-heading>
      <eamx-heading-title>Projects</eamx-heading-title>
      <eamx-breadcrumb />
      <eamx-heading-actions>
        <a mat-stroked-button [routerLink]="['create']">
          <mat-icon>create</mat-icon> {{ 'projects.create' | transloco }}
        </a>
      </eamx-heading-actions>
    </eamx-heading>

    <mat-card class="m-3">
      <mat-card-content>
        <project-search
          (refresh)="onRefresh()"
          (searchProjects)="onSearch($event)"
        />
        <project-list [view]="view()" (delete)="onDelete($event)" />
      </mat-card-content>
    </mat-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ProjectsStore],
})
export class ProjectOverviewComponent {
  private readonly store = inject(ProjectsStore);
  private readonly dialogSvc = inject(MatDialog);

  protected readonly view = this.store.view;

  onRefresh() {
    this.store.refresh();
  }

  onSearch(value?: string) {
    this.store.searchValue.set(value || '');
  }

  onDelete(project: ProjectDto) {
    this.dialogSvc
      .open<ConfirmationDialogComponent, ConfirmationDialogData, boolean>(
        ConfirmationDialogComponent,
        {
          data: {
            title: 'Delete Project',
            message: `Are you sure you want to delete the project '${project.title}'?`,
          },
        }
      )
      .afterClosed()
      .pipe(filter(confirmed => !!confirmed))
      .subscribe(() => this.store.deleteMutation.mutate(project));
  }
}
