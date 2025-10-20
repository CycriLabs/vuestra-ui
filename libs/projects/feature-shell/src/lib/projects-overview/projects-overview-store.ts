import { computed, inject, Injector } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { ToastService } from '@eam-js/components/toast';
import { ViewState } from '@eam-js/components/view-container';
import { composeMixins, Pagination } from '@eam-js/core/data-access';
import { HttpError, injectMutation, injectQuery } from '@eam-js/core/http';
import { createPayload } from '@eam-js/core/processes';
import { CreateProjectPayloadDto, ProjectDto } from '@eam-js/projects/api';
import {
  PROJECTS_KEYS,
  ProjectsApiService,
} from '@eam-js/projects/data-access';
import { linkedQueryParam } from '@eam-js/utilities/inject';
import { truthy } from '@eam-js/utilities/rxjs';
import { lastValueFrom } from 'rxjs';
import { CreateProjectDialog } from '../dialogs/create-project-dialog';

export class ProjectsOverviewStore extends composeMixins(Pagination) {
  private readonly injector = inject(Injector);
  private readonly toast = inject(ToastService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly dialogService = inject(MatDialog);
  private readonly projectsApiService = inject(ProjectsApiService);
  private readonly toastService = inject(ToastService);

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
  }));

  readonly view = computed<ViewState<ProjectDto[]>>(() => ({
    loaded: this.projectsQuery.isFetched(),
    loading: this.projectsQuery.isLoading(),
    error: this.projectsQuery.error()?.message,
    data: this.projectsQuery.data()?.data || [],
  }));

  readonly createProjectMutation = injectMutation(() => ({
    mutationFn: ({ payload }: { payload: CreateProjectPayloadDto }) =>
      lastValueFrom(this.projectsApiService.create(createPayload(payload))),
    onSuccess: () => {
      this.toast.success({
        title: 'projects.notifications.projectCreated.title',
        message: 'projects.notifications.projectCreated.message',
      });
      this.projectsQuery.refetch();
    },
  }));

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (project: ProjectDto) =>
      lastValueFrom(this.projectsApiService.delete(project.slug)),
    onSuccess: (_, project) => {
      this.toastService.success({
        title: 'projects.notifications.projectDeleted.title',
        message: 'projects.notifications.projectDeleted.message',
        params: {
          project,
        },
      });
    },
    onError: (error: HttpError) => {
      this.toastService.error({
        title: 'projects.notifications.projectDeleted.errorTitle',
        message: error.message,
      });
    },
  }));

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
      .subscribe(() => this.deleteMutation.mutate(project));
  }
}
