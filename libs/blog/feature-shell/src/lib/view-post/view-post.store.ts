import { inject } from '@angular/core';
import { CreateCommentDto } from '@eam-js/blog/api';
import {
  POST_COMMENTS_KEYS,
  POST_KEYS,
  PostCommentsApiService,
  PostsApiService,
} from '@eam-js/blog/data-access';
import { injectMutation, injectQuery } from '@eam-js/core/http';
import { createPayload } from '@eam-js/core/processes';
import { injectParams } from '@eam-js/utilities/inject';
import { lastValueFrom } from 'rxjs';
import { PATH_PARAM_POST_SLUG } from '../routes';

export class PostStore {
  private readonly projectsApiService = inject(PostsApiService);
  private readonly postCommentsApiService = inject(PostCommentsApiService);

  private readonly slug = injectParams(PATH_PARAM_POST_SLUG);

  readonly post = injectQuery(() => ({
    queryKey: POST_KEYS.post(this.slug()!),
    queryFn: () => lastValueFrom(this.projectsApiService.readOne(this.slug()!)),
  }));

  readonly comments = injectQuery(() => ({
    queryKey: POST_COMMENTS_KEYS.post(this.slug()!),
    queryFn: () =>
      lastValueFrom(
        this.postCommentsApiService.read(this.slug()!, {
          sort: ['created', 'DESC'],
        })
      ),
  }));

  readonly createComment = injectMutation(() => ({
    mutationFn: (comment: CreateCommentDto) =>
      lastValueFrom(
        this.postCommentsApiService.create(
          comment.businessIdentifier,
          createPayload(comment)
        )
      ),
  }));
}
