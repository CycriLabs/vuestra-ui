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
      onSuccess: (result, variables) => {
        this.toast.success({
          title: 'persons.notifications.personCreated.title',
          message: 'persons.notifications.personCreated.message',
          params: {
            person: result.data,
          },
        });
        this.queryClient.invalidateQueries({
          queryKey: PROJECTS_KEYS.project(variables.projectSlug),
        });
      },
    });
  }
}
