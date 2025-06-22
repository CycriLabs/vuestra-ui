import { inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastService } from '@eam-js/components/toast';
import { HttpError, injectMutation, injectQuery } from '@eam-js/core/http';
import {
  PROJECTS_KEYS,
  ProjectsApiService,
} from '@eam-js/projects/data-access';
import { injectParam } from '@eam-js/utilities/inject';
import { lastValueFrom } from 'rxjs';
import { PATH_PARAM_PROJECT_SLUG } from '../routes';

export class ProjectStore {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toastService = inject(ToastService);
  private readonly projectsApiService = inject(ProjectsApiService);

  private readonly projectSlug = injectParam<string>(PATH_PARAM_PROJECT_SLUG);

  readonly project = injectQuery(() => ({
    queryKey: PROJECTS_KEYS.project(this.projectSlug()),
    queryFn: () =>
      lastValueFrom(this.projectsApiService.readOne(this.projectSlug())),
  }));

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: () =>
      lastValueFrom(this.projectsApiService.delete(this.projectSlug())),
    onSuccess: () => {
      this.toastService.success({
        title: 'Delete Project',
        message: 'The project was deleted successfully.',
      });
      this.router.navigate(['..'], { relativeTo: this.route });
    },
    onError: (error: HttpError) => {
      this.toastService.error({
        title: 'Delete Project',
        message: `The project could not be deleted. ${error.message}`,
      });
    },
  }));
}
