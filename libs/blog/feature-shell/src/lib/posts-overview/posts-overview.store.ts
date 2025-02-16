import { computed, inject } from '@angular/core';
import { PostDto } from '@eam-js/blog/api';
import { PostsApiService } from '@eam-js/blog/data-access';
import { HttpError } from '@eam-js/core/http';
import { indicate } from '@eam-js/utilities/rxjs';
import { tapResponse } from '@ngrx/operators';
import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';
import {
  SelectEntityId,
  setAllEntities,
  withEntities,
} from '@ngrx/signals/entities';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap } from 'rxjs';

interface State {
  loaded: boolean;
  loading: boolean;
  error: string;
}

const initialState: State = {
  loaded: false,
  loading: false,
  error: '',
};

const selectId: SelectEntityId<PostDto> = entity => entity.slug;

export const PostsOverviewStore = signalStore(
  withEntities<PostDto>(),
  withState<State>(initialState),
  withComputed(store => ({
    view: computed(() => ({
      loaded: store.loaded(),
      loading: store.loading(),
      error: store.error(),
      data: store.entities(),
    })),
  })),
  withMethods((store, service = inject(PostsApiService)) => ({
    load: rxMethod<void>(
      pipe(
        switchMap(() =>
          service.read({}).pipe(
            indicate(loading => patchState(store, { loading })),
            tapResponse({
              next: entities =>
                patchState(store, setAllEntities(entities.data, { selectId }), {
                  loaded: true,
                }),
              error: (error: HttpError) =>
                patchState(store, { error: error.message }),
            })
          )
        )
      )
    ),
  })),
  withHooks({ onInit: store => store.load() })
);
