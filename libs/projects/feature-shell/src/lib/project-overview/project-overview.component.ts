import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {
  ConfirmationDialogComponent,
  ConfirmationDialogData,
} from '@eam-js/components/confirmation-dialog';
import { ProjectDto } from '@eam-js/projects/api';
import { filter } from 'rxjs';
import { ProjectOverviewStore } from './project-overview.store';

@Component({
  selector: 'project-overview',
  templateUrl: './project-overview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ProjectOverviewStore],
})
export class ProjectOverviewComponent implements OnInit {
  projects$ = this.store.projects$;
  loading$ = this.store.loading$;
  loaded$ = this.store.loaded$;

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
            message: `Are you sure you want to delete the project '${project.name}'?`,
          },
        }
      )
      .afterClosed()
      .pipe(filter(confirmed => !!confirmed))
      .subscribe(() => this.store.delete$(project));
  }
}
