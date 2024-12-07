import { inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastService } from '@eam-js/components/toast';
import { withCallStatus } from '@eam-js/core/data-access';
import { HttpError } from '@eam-js/core/http';
import { ProjectDto } from '@eam-js/projects/api';
import { ProjectsApiService } from '@eam-js/projects/data-access';
import { indicate } from '@eam-js/utilities/rxjs';
import { tapResponse } from '@ngrx/operators';
import {
  patchState,
  signalStore,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { injectParams } from 'ngxtension/inject-params';
import { exhaustMap, pipe, switchMap, tap } from 'rxjs';
import { PATH_PARAM_PROJECT_SLUG } from '../routes';

interface State {
  project: ProjectDto | null;
  deleting: boolean;
}

const initialState: State = {
  project: null,
  deleting: false,
};

export const ViewProjectStore = signalStore(
  withState<State>(initialState),
  withCallStatus({ initialValue: 'loading' }),
  withMethods(
    (
      store,
      projectSlug = injectParams(PATH_PARAM_PROJECT_SLUG),
      projectsApiService = inject(ProjectsApiService),
      router = inject(Router),
      route = inject(ActivatedRoute),
      toastService = inject(ToastService)
    ) => ({
      loadProject: rxMethod<void>(
        pipe(
          switchMap(() => projectsApiService.readOne(projectSlug()!)),
          tap(project => patchState(store, () => ({ project }))),
          tap(() => store.setLoaded())
        )
      ),
      deleteProject: rxMethod<void>(
        pipe(
          exhaustMap(() => projectsApiService.delete(projectSlug()!)),
          indicate(deleting => patchState(store, () => ({ deleting }))),
          tapResponse(
            () => {
              toastService.success({
                title: 'Delete Project',
                message: 'The project was deleted successfully.',
              });
              router.navigate(['..'], { relativeTo: route });
            },
            (error: HttpError) =>
              toastService.error({
                title: 'Delete Project',
                message: `The project could not be deleted. ${error.message}`,
              })
          )
        )
      ),
    })
  ),
  withHooks({
    onInit: store => store.loadProject(),
    onDestroy: store => store.loadProject.unsubscribe(),
  })
);
