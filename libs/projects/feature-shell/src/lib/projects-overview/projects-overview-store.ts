import { computed, inject, Injector, signal } from '@angular/core';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { composeMixins, Pagination } from '@vuestra/core/data-access';
import { injectMutation, injectQuery } from '@vuestra/core/http';
import { ProjectDto, ProjectState, ProjectType } from '@vuestra/projects/api';
import { ProjectsRepository } from '@vuestra/projects/data-access';
import { linkedQueryParam } from '@vuestra/utilities/inject';
import { truthy } from '@vuestra/utilities/rxjs';
import { CreateProjectDialog } from '../dialogs/create-project-dialog';
import {
  EditProjectDialog,
  EditProjectDialogData,
} from '../dialogs/edit-project-dialog';

/** Segments of the status filter; all includes inactive projects. */
export type ProjectStatusFilter = 'all' | 'active' | 'archived';

const STATUS_STATES: Record<ProjectStatusFilter, ProjectState[] | undefined> = {
  all: undefined,
  active: ['ACTIVE'],
  archived: ['ARCHIVED'],
};

export class ProjectsOverviewStore extends composeMixins(Pagination) {
  private readonly injector = inject(Injector);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly dialogService = inject(Dialog);
  private readonly projectsRepository = inject(ProjectsRepository);

  readonly searchValue = linkedQueryParam<string>('searchValue', {
    defaultValue: '',
  });
  private readonly statusParam = linkedQueryParam<string>('status');
  readonly status = computed<ProjectStatusFilter>(() => {
    const status = this.statusParam();
    return status === 'active' || status === 'archived' ? status : 'all';
  });
  readonly types = signal<ProjectType[]>([]);

  readonly projectsQuery = injectQuery(() =>
    this.projectsRepository.projects({
      title: this.searchValue(),
      state: STATUS_STATES[this.status()],
      type: this.types().length ? this.types() : undefined,
      $top: this.pageSize(),
      $skip: this.offset(),
    })
  );

  readonly createProjectMutation = injectMutation(() =>
    this.projectsRepository.createProject()
  );

  readonly deleteMutation = injectMutation(() =>
    this.projectsRepository.deleteProject()
  );

  setStatus(status: ProjectStatusFilter) {
    this.statusParam.set(status === 'all' ? null : status);
    this.pageIndex.set(1);
  }

  setTypes(types: ProjectType[]) {
    this.types.set(types);
    this.pageIndex.set(1);
  }

  openCreateProjectDialog() {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }

    this.dialogService.open(CreateProjectDialog, {
      injector: this.injector,
    });
  }

  openEditProjectDialog(project: ProjectDto) {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }

    this.dialogService
      .open<boolean, EditProjectDialogData>(EditProjectDialog, {
        injector: this.injector,
        data: { project },
      })
      .closed.pipe(truthy())
      .subscribe(() => this.projectsQuery.refetch());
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
