import { Injectable } from '@angular/core';
import { CommentDto, CreateCommentDto } from '@eam-js/blog/api';
import { PostCommentsApiService } from '@eam-js/blog/data-access';
import { CoreFacade } from '@eam-js/core';
import { HttpError } from '@eam-js/core/http';
import { indicate } from '@eam-js/utilities/rxjs';
import { ComponentStore } from '@ngrx/component-store';
import { tapResponse } from '@ngrx/operators';
import { Observable, exhaustMap, map, switchMap } from 'rxjs';

interface State {
  entity: CommentDto[];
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

@Injectable()
export class PostCommentsStore extends ComponentStore<State> {
  slug$ = this.coreFacade.selectRouteParam('slug');

  entity$ = super.select(state => state.entity);
  loading$ = super.select(state => state.loading);

  readonly read$ = super.effect(() =>
    this.slug$.pipe(
      switchMap(slug =>
        this.postCommentsApiService
          .read(slug, { sort: ['created', 'DESC'] })
          .pipe(
            indicate(loading => super.patchState({ loading })),
            map(collection => collection.data),
            tapResponse(
              entity => super.patchState({ entity, error: '' }),
              (error: HttpError) => super.patchState({ error: error.message })
            )
          )
      )
    )
  );

  readonly create$ = super.effect((comment$: Observable<CreateCommentDto>) =>
    comment$.pipe(
      exhaustMap(comment =>
        this.postCommentsApiService
          .create(comment.businessIdentifier, comment)
          .pipe(
            indicate(loading => super.patchState({ loading })),
            tapResponse(
              persisted =>
                super.patchState(state => ({
                  ...state,
                  entity: [persisted, ...state.entity],
                  error: '',
                })),
              (error: HttpError) => super.patchState({ error: error.message })
            )
          )
      )
    )
  );

  constructor(
    private readonly coreFacade: CoreFacade,
    private readonly postCommentsApiService: PostCommentsApiService
  ) {
    super(initialState);
  }
}
