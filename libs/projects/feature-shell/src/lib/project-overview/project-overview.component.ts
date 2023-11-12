import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { BreadcrumbModule } from '@eam-js/components/breadcrumb';
import {
  ConfirmationDialogComponent,
  ConfirmationDialogData,
} from '@eam-js/components/confirmation-dialog';
import { HeadingModule } from '@eam-js/components/heading';
import { ToastModule } from '@eam-js/components/toast';
import { ProjectDto } from '@eam-js/projects/api';
import { ProjectListComponent } from '@eam-js/projects/ui';
import { TranslocoDirective } from '@ngneat/transloco';
import { filter } from 'rxjs';
import { ProjectOverviewStore } from './project-overview.store';
import { ProjectSearchComponent } from './project-search/project-search.component';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatCardModule,
    MatDialogModule,
    MatIconModule,
    BreadcrumbModule,
    HeadingModule,
    ToastModule,
    ProjectSearchComponent,
    ProjectListComponent,
    TranslocoDirective,
  ],
  selector: 'project-overview',
  templateUrl: './project-overview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ProjectOverviewStore],
})
export class ProjectOverviewComponent implements OnInit {
  view$ = this.store.view$;

  constructor(
    private readonly dialogSvc: MatDialog,
    private readonly store: ProjectOverviewStore
  ) {}

  ngOnInit() {
    this.onSearch();
  }

  onRefresh(value?: string) {
    this.onSearch(value);
  }

  onSearch(value?: string) {
    this.store.search$(value || '');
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
      .subscribe(() => this.store.delete$(project));
  }
}
