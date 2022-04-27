import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpError } from '@eam-js/common/http';
import { Logger } from '@eam-js/common/logging';
import {
  ConfirmationDialogComponent,
  ConfirmationDialogData,
} from '@eam-js/components/confirmation-dialog';
import { ToastService } from '@eam-js/components/toast';
import { IssueDto } from '@eam-js/issues/api';
import { ProjectDto } from '@eam-js/projects/api';
import { ProjectsApiService } from '@eam-js/projects/data-access';
import { defined, truthy } from '@eam-js/utilities/rxjs';
import { exhaustMap, map, share, switchMap } from 'rxjs/operators';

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
    private readonly logger: Logger,
    private readonly toastService: ToastService
  ) {}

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
      .pipe(
        truthy(),
        exhaustMap(() => this.projectsApiService.delete(project.id))
      )
      .subscribe({
        next: () => this.projectDeleted(),
        error: (err: HttpError) =>
          this.toastService.error({
            title: 'Delete Project',
            message: `The project could not be deleted. ${err.message}`,
          }),
      });
  }

  private projectDeleted() {
    this.toastService.success({
      title: 'Delete Project',
      message: 'The project was deleted successfully.',
    });
    this.goToOverview();
  }

  private goToOverview() {
    this.router.navigate(['..'], {
      relativeTo: this.activatedRoute,
    });
  }

  async createIssue(project: ProjectDto) {
    const module = await import('@eam-js/issues/shared');
    this.dialogSvc
      .open(module.CreateIssueDialogModule.getComponent(), {
        data: { project },
      })
      .afterClosed()
      .pipe(defined())
      .subscribe({
        next: (result: IssueDto) =>
          this.toastService.success({
            title: 'Issue Created',
            message: `The issue '${result.title}' was created successfully.`,
          }),
      });
  }
}
