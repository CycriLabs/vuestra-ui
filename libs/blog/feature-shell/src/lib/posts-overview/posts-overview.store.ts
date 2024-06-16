import { Injectable } from '@angular/core';
import { PostDto } from '@eam-js/blog/api';
import { PostsApiService } from '@eam-js/blog/data-access';
import { HttpError } from '@eam-js/core/http';
import { indicate } from '@eam-js/utilities/rxjs';
import { ComponentStore } from '@ngrx/component-store';
import { tapResponse } from '@ngrx/operators';

interface State {
  loaded: boolean;
  loading: boolean;
  error: string;
  entities: PostDto[];
}

const initialState: State = {
  loaded: false,
  loading: false,
  error: '',
  entities: [],
};

@Injectable()
export class PostsOverviewStore extends ComponentStore<State> {
  view$ = super.select(state => ({
    data: state.entities,
    loading: state.loading,
    loaded: state.loaded,
    error: state.error,
  }));

  readonly load$ = super.effect(() =>
    this.postsApiService.read({}).pipe(
      indicate(loading => super.patchState({ loading })),
      tapResponse(
        entities =>
          super.patchState({
            entities: entities.data,
            loaded: true,
            error: '',
          }),
        (err: HttpError) => super.patchState({ error: err.message })
      )
    )
  );

  constructor(private readonly postsApiService: PostsApiService) {
    super(initialState);
  }
}
