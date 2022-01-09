import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {
  ConfirmationDialogComponent,
  ConfirmationDialogData,
} from '@eam-js/components/confirmation-dialog';
import { ProjectDto } from '@eam-js/projects/api';
import { ProjectsApiService } from '@eam-js/projects/data-access';
import { BehaviorSubject, exhaustMap, filter } from 'rxjs';

@Component({
  selector: 'project-overview',
  templateUrl: './project-overview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectOverviewComponent implements OnInit {
  projects$ = new BehaviorSubject<ProjectDto[]>([]);
  loading$ = new BehaviorSubject<boolean>(false);

  constructor(
    private readonly dialogSvc: MatDialog,
    private readonly projectsApiService: ProjectsApiService
  ) {}

  ngOnInit() {
    this.onSearch();
  }

  onRefresh() {
    this.onSearch();
  }

  onSearch(value?: string) {
    this.projectsApiService
      .read({
        ...(value
          ? {
              filter: [
                {
                  field: 'name',
                  operator: '$cont',
                  value,
                },
              ],
            }
          : {}),
      })
      .subscribe({
        next: entities => this.projects$.next(entities.data),
        error: err => console.log(err),
      });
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
      .pipe(
        filter(confirmed => !!confirmed),
        exhaustMap(() => this.projectsApiService.delete(project.id))
      )
      .subscribe({
        next: () => this.onRefresh(),
        error: err => console.log(err),
      });
  }
}
