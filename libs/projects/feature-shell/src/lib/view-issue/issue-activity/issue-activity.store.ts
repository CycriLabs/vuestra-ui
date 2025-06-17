import { computed, inject } from '@angular/core';
import { HttpError } from '@eam-js/core/http';
import { IssueRevisionDto } from '@eam-js/projects/api';
import { ProjectIssueRevisionsApiService } from '@eam-js/projects/data-access';
import { defined, indicate } from '@eam-js/utilities/rxjs';
import { tapResponse } from '@ngrx/operators';
import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap } from 'rxjs';
import { ViewIssueStore } from '../view-issue.store';

interface State {
  entity: IssueRevisionDto[];
  loaded: boolean;
  loading: boolean;
  error: string;
}

const initialState: State = {
  entity: [],
  loaded: false,
  loading: false,
  error: '',
};

export const IssueActivityStore = signalStore(
  withState<State>(initialState),
  withComputed(store => ({
    view: computed(() => ({
      loaded: store.loaded(),
      loading: store.loading(),
      error: store.error(),
      data: store.entity(),
    })),
  })),
  withMethods(
    (
      store,
      viewStore = inject(ViewIssueStore),
      api = inject(ProjectIssueRevisionsApiService)
    ) => ({
      read: rxMethod<void>(
        pipe(
          switchMap(() => viewStore.issue$),
          defined(),
          switchMap(({ project, businessId }) =>
            api.read(project.slug, businessId).pipe(
              indicate(loading => patchState(store, { loading })),
              tapResponse(
                collection =>
                  patchState(store, () => ({
                    entity: collection.data,
                    loaded: true,
                    loading: false,
                  })),
                (error: HttpError) =>
                  patchState(store, { error: error.message })
              )
            )
          )
        )
      ),
    })
  ),
  withHooks({
    onInit: store => store.read(),
    onDestroy: store => store.read.destroy(),
  })
);
