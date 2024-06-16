import { Injectable } from '@angular/core';
import { PostDto } from '@eam-js/blog/api';
import { PostsApiService } from '@eam-js/blog/data-access';
import { CoreFacade } from '@eam-js/core';
import { HttpError } from '@eam-js/core/http';
import { indicate } from '@eam-js/utilities/rxjs';
import { ComponentStore } from '@ngrx/component-store';
import { tapResponse } from '@ngrx/operators';
import { switchMap } from 'rxjs';

interface State {
  entity: PostDto | null;
  loaded: boolean;
  loading: boolean;
  error: string;
}

const initialState: State = {
  entity: null,
  loaded: false,
  loading: false,
  error: '',
};

@Injectable()
export class ViewPostStore extends ComponentStore<State> {
  slug$ = this.coreFacade.selectRouteParam('slug');
  entity$ = super.select(state => state.entity);
  loading$ = super.select(state => state.loading);

  readonly read$ = super.effect(() =>
    this.slug$.pipe(
      switchMap(slug =>
        this.postsApiService.readOne(slug).pipe(
          indicate(loading => super.patchState({ loading })),
          tapResponse(
            entity => super.patchState({ entity, error: '' }),
            (error: HttpError) => super.patchState({ error: error.message })
          )
        )
      )
    )
  );

  constructor(
    private readonly coreFacade: CoreFacade,
    private readonly postsApiService: PostsApiService
  ) {
    super(initialState);
  }
}
