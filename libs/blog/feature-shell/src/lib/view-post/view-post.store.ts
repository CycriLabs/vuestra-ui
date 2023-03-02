import { Injectable } from '@angular/core';
import { CommentDto, CreateCommentDto, PostDto } from '@eam-js/blog/api';
import {
  PostCommentsApiService,
  PostsApiService,
} from '@eam-js/blog/data-access';
import { HttpError } from '@eam-js/common/http';
import { CoreFacade } from '@eam-js/core';
import { indicate } from '@eam-js/utilities/rxjs';
import { ComponentStore, tapResponse } from '@ngrx/component-store';
import { exhaustMap, map, Observable, switchMap } from 'rxjs';

interface State {
  entity: PostDto | null;
  comments: CommentDto[];
  loaded: boolean;
  loading: boolean;
  commentsLoading: boolean;
  error: string;
}

const initialState: State = {
  entity: null,
  comments: [],
  loaded: false,
  loading: false,
  commentsLoading: false,
  error: '',
};

@Injectable()
export class ViewPostStore extends ComponentStore<State> {
  slug$ = this.coreFacade.selectRouteParam('slug');
  entity$ = super.select(state => state.entity);
  loading$ = super.select(state => state.loading);
  comments$ = super.select(state => state.comments);
  commentsLoading$ = super.select(state => state.commentsLoading);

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

  readonly readComments$ = super.effect(() =>
    this.slug$.pipe(
      switchMap(slug =>
        this.postCommentsApiService.read(slug, {}).pipe(
          indicate(loading => super.patchState({ commentsLoading: loading })),
          map(collection => collection.data),
          tapResponse(
            comments => super.patchState({ comments, error: '' }),
            (error: HttpError) => super.patchState({ error: error.message })
          )
        )
      )
    )
  );

  readonly createComment$ = super.effect(
    (comment$: Observable<CreateCommentDto>) =>
      comment$.pipe(
        exhaustMap(comment =>
          this.postCommentsApiService
            .create(comment.businessIdentifier, comment)
            .pipe(
              indicate(loading =>
                super.patchState({ commentsLoading: loading })
              ),
              tapResponse(
                persisted =>
                  super.patchState({ comments: [persisted], error: '' }),
                (error: HttpError) => super.patchState({ error: error.message })
              )
            )
        )
      )
  );

  constructor(
    private readonly coreFacade: CoreFacade,
    private readonly postsApiService: PostsApiService,
    private readonly postCommentsApiService: PostCommentsApiService
  ) {
    super(initialState);
  }
}
