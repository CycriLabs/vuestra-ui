import { inject } from '@angular/core';
import { withCallStatus } from '@eam-js/core/data-access';
import { HttpError } from '@eam-js/core/http';
import { IssueDto } from '@eam-js/projects/api';
import { ProjectIssuesApiService } from '@eam-js/projects/data-access';
import { injectParams } from '@eam-js/utilities/inject';
import { tapResponse } from '@ngrx/operators';
import {
  patchState,
  signalStore,
  type,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap } from 'rxjs';
import { PATH_PARAM_PROJECT_SLUG } from '../routes';

interface State {
  issues: IssueDto[];
}

const initialState: State = {
  issues: [],
};

export const ProjectIssuesStore = signalStore(
  withState<State>(initialState),
  withCallStatus({ initialValue: 'loading', errorType: type<HttpError>() }),
  withMethods(
    (
      store,
      projectSlug = injectParams(PATH_PARAM_PROJECT_SLUG),
      projectIssuesService = inject(ProjectIssuesApiService)
    ) => ({
      loadIssues: rxMethod<void>(
        pipe(
          switchMap(() =>
            projectIssuesService.read(projectSlug()!, {
              $top: 5,
              sort: ['created', 'DESC'],
            })
          ),
          tapResponse(
            issues => {
              patchState(store, () => ({ issues: issues.data }));
              store.setLoaded();
            },
            (error: HttpError) => store.setError(error)
          )
        )
      ),
    })
  ),
  withHooks({
    onInit: store => store.loadIssues(),
    onDestroy: store => store.loadIssues.destroy(),
  })
);
