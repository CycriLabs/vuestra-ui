import { inject, Injectable } from '@angular/core';
import { ToastService } from '@eam-js/components/toast';
import { mutationOptions, QueryClient } from '@eam-js/core/http';
import { createPayload } from '@eam-js/core/processes';
import { UpdateProjectDto } from '@eam-js/projects/api';
import { lastValueFrom } from 'rxjs';
import { PROJECTS_KEYS, ProjectsApiService } from './projects-api.service';

@Injectable({ providedIn: 'root' })
export class ProjectsRepository {
  private readonly toast = inject(ToastService);
  private readonly queryClient = inject(QueryClient);
  private readonly client = inject(ProjectsApiService);

  updateProject() {
    return mutationOptions({
      mutationFn: ({
        projectSlug,
        payload,
      }: {
        projectSlug: string;
        payload: UpdateProjectDto;
      }) =>
        lastValueFrom(this.client.update(projectSlug, createPayload(payload))),
      onSuccess: (_, variables) => {
        this.toast.success({
          title: 'projects.notifications.projectUpdated.title',
          message: 'projects.notifications.projectUpdated.message',
        });
        this.queryClient.invalidateQueries({
          queryKey: PROJECTS_KEYS.project(variables.projectSlug),
        });
      },
    });
  }
}
