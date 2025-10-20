import { HttpContext } from '@angular/common/http';
import { inject, Injector } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import {
  injectMutation,
  injectQuery,
  REDIRECT_ON_404,
} from '@eam-js/core/http';
import { ProjectDto } from '@eam-js/projects/api';
import {
  PROJECT_ISSUES_KEYS,
  ProjectIssuesApiService,
  PROJECTS_KEYS,
  ProjectsApiService,
} from '@eam-js/projects/data-access';
import { injectParam } from '@eam-js/utilities/inject';
import { truthy } from '@eam-js/utilities/rxjs';
import { lastValueFrom } from 'rxjs';
import { CreateIssueDialog } from '../dialogs/create-issue-dialog';
import { ProjectsRepository } from '../projects-repository';
import { PATH_PARAM_PROJECT_SLUG } from '../routes';

export class ViewProjectStore {
  private readonly injector = inject(Injector);
  private readonly router = inject(Router);
  private readonly dialogService = inject(MatDialog);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly projectsApiService = inject(ProjectsApiService);
  private readonly projectIssuesApiService = inject(ProjectIssuesApiService);
  private readonly projectsRepository = inject(ProjectsRepository);

  private readonly projectSlug = injectParam<string>(PATH_PARAM_PROJECT_SLUG);

  readonly projectQuery = injectQuery(() => ({
    queryKey: PROJECTS_KEYS.project(this.projectSlug()),
    queryFn: () =>
      lastValueFrom(
        this.projectsApiService.readOne(this.projectSlug(), {
          context: new HttpContext().set(REDIRECT_ON_404, true),
        })
      ),
  }));

  readonly issuesQuery = injectQuery(() => ({
    queryKey: PROJECT_ISSUES_KEYS.issues(this.projectSlug()),
    queryFn: () =>
      lastValueFrom(
        this.projectIssuesApiService.read(this.projectSlug(), {
          $top: 5,
          sort: ['created', 'DESC'],
        })
      ),
  }));

  readonly deleteMutation = injectMutation(() =>
    this.projectsRepository.deleteProject()
  );

  deleteProjectConfirmation(project: ProjectDto) {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }

    this.confirmationService
      .open({
        title: 'projects.notifications.deleteProject.title',
        message: 'projects.notifications.deleteProject.message',
        params: {
          project,
        },
      })
      .pipe(truthy())
      .subscribe(() =>
        this.deleteMutation.mutate(project, {
          onSuccess: () => this.router.navigate(['/projects']),
        })
      );
  }

  openCreateIssueDialog(project: ProjectDto) {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }

    this.dialogService
      .open<CreateIssueDialog>(CreateIssueDialog, {
        injector: this.injector,
        data: { project },
      })
      .afterClosed()
      .pipe(truthy())
      .subscribe(() => this.issuesQuery.refetch());
  }
}
