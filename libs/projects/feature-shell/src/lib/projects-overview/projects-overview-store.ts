import { inject, Injector } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { composeMixins, Pagination } from '@eam-js/core/data-access';
import {
  injectMutation,
  injectQuery,
  keepPreviousData,
} from '@eam-js/core/http';
import { ProjectDto } from '@eam-js/projects/api';
import {
  PROJECTS_KEYS,
  ProjectsApiService,
} from '@eam-js/projects/data-access';
import { linkedQueryParam } from '@eam-js/utilities/inject';
import { truthy } from '@eam-js/utilities/rxjs';
import { lastValueFrom } from 'rxjs';
import { CreateProjectDialog } from '../dialogs/create-project-dialog';
import { ProjectsRepository } from '../projects-repository';

export class ProjectsOverviewStore extends composeMixins(Pagination) {
  private readonly injector = inject(Injector);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly dialogService = inject(MatDialog);
  private readonly projectsApiService = inject(ProjectsApiService);
  private readonly projectsRepository = inject(ProjectsRepository);

  readonly searchValue = linkedQueryParam<string>('searchValue', {
    defaultValue: '',
  });

  readonly projectsQuery = injectQuery(() => ({
    queryKey: PROJECTS_KEYS.criteria({
      title: this.searchValue(),
      $top: this.pageSize(),
      $skip: this.offset(),
    }),
    queryFn: () =>
      lastValueFrom(
        this.projectsApiService.read({
          title: this.searchValue(),
          $top: this.pageSize(),
          $skip: this.offset(),
        })
      ),
    placeholderData: keepPreviousData,
  }));

  readonly createProjectMutation = injectMutation(() =>
    this.projectsRepository.createProject()
  );

  readonly deleteMutation = injectMutation(() =>
    this.projectsRepository.deleteProject()
  );

  openCreateProjectDialog() {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }

    this.dialogService.open<CreateProjectDialog>(CreateProjectDialog, {
      injector: this.injector,
    });
  }

  deleteProjectConfirmation(project: ProjectDto) {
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
          onSuccess: () => {
            this.projectsQuery.refetch();
          },
        })
      );
  }
}
