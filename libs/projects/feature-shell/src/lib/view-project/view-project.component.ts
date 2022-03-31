import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { Logger } from '@eam-js/common/logging';
import {
  ConfirmationDialogComponent,
  ConfirmationDialogData,
} from '@eam-js/components/confirmation-dialog';
import { ProjectDto } from '@eam-js/projects/api';
import { ProjectsApiService } from '@eam-js/projects/data-access';
import { map, share, switchMap } from 'rxjs/operators';

@Component({
  selector: 'view-project',
  templateUrl: './view-project.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewProjectComponent {
  project$ = this.route.paramMap.pipe(
    map(params => params.get('id')),
    switchMap(id =>
      this.projectsApiService.readById(Number(id), {
        join: { field: 'creator', select: ['name'] },
      })
    ),
    share()
  );

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly dialogSvc: MatDialog,
    private readonly projectsApiService: ProjectsApiService,
    private readonly activatedRoute: ActivatedRoute,
    private readonly logger: Logger
  ) {}

  private _goToOverview() {
    this.router.navigate(['..'], {
      relativeTo: this.activatedRoute,
    });
  }

  delete(project: ProjectDto) {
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
      .subscribe(confirmed => {
        if (confirmed) {
          this.projectsApiService.delete(project.id).subscribe({
            next: () => this._goToOverview(),
            error: err => this.logger.error(err),
          });
        }
      });
  }

  async createIssue(project: ProjectDto) {
    const module = await import('@eam-js/issues/shared');
    this.dialogSvc
      .open(module.CreateIssueDialogModule.getComponent(), {
        data: { project },
      })
      .afterClosed()
      .subscribe({
        next: result => this.logger.info(result),
      });
  }
}
