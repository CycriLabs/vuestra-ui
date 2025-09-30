import { computed, inject, signal } from '@angular/core';
import { ToastService } from '@eam-js/components/toast';
import { ViewState } from '@eam-js/components/view-container';
import {
  HttpError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@eam-js/core/http';
import { ProjectDto } from '@eam-js/projects/api';
import {
  PROJECTS_KEYS,
  ProjectsApiService,
} from '@eam-js/projects/data-access';
import { lastValueFrom } from 'rxjs';

export class ProjectsStore {
  private readonly queryClient = inject(QueryClient);
  private readonly projectsApiService = inject(ProjectsApiService);
  private readonly toastService = inject(ToastService);

  readonly searchValue = signal<string>('');

  readonly projects = injectQuery(() => ({
    queryKey: PROJECTS_KEYS.search(this.searchValue()),
    queryFn: () =>
      lastValueFrom(
        this.projectsApiService.read(
          this.createSearchParams(this.searchValue())
        )
      ),
  }));

  readonly view = computed<ViewState<ProjectDto[]>>(() => ({
    loaded: this.projects.isFetched(),
    loading: this.projects.isLoading(),
    error: this.projects.error()?.message,
    data: this.projects.data()?.data || [],
  }));

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (project: ProjectDto) =>
      lastValueFrom(this.projectsApiService.delete(project.slug)),
    onSuccess: (_, project) => {
      this.toastService.success({
        title: 'Project deleted',
        message: `Project '${project.title}' deleted successfully.`,
      });
    },
    onError: (error: HttpError) => {
      this.toastService.error({
        title: 'Project not deleted',
        message: error.message,
      });
    },
  }));

  refresh() {
    this.queryClient.invalidateQueries({
      queryKey: PROJECTS_KEYS.search(this.searchValue()),
    });
  }

  private createSearchParams(value?: string) {
    return {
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
    };
  }
}
