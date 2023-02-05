import { Injectable } from '@angular/core';
import { PostDto } from '@eam-js/blog/api';
import { PostsApiService } from '@eam-js/blog/data-access';
import { HttpError } from '@eam-js/common/http';
import { CoreFacade } from '@eam-js/core';
import { indicate } from '@eam-js/utilities/rxjs';
import { ComponentStore, tapResponse } from '@ngrx/component-store';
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
  id$ = this.coreFacade.selectRouteParam('slug');
  entity$ = super.select(state => state.entity);
  loading$ = super.select(state => state.loading);

  readonly read$ = super.effect(() =>
    this.id$.pipe(
      switchMap(id =>
        this.apiService.readOne(id).pipe(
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
    private readonly apiService: PostsApiService
  ) {
    super(initialState);
  }
}
