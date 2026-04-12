import { inject } from '@angular/core';
import {
  POST_COMMENTS_KEYS,
  POST_KEYS,
  PostCommentsApiService,
  PostsApiService,
} from '@eam-js/blog/data-access';
import { ToastService } from '@eam-js/components/toast';
import { injectMutation, injectQuery, QueryClient } from '@eam-js/core/http';
import { createPayload } from '@eam-js/core/processes';
import { injectParam } from '@eam-js/utilities/inject';
import { lastValueFrom } from 'rxjs';
import { PATH_PARAM_POST_SLUG } from '../routes';

export class PostStore {
  private readonly toastService = inject(ToastService);
  private readonly queryClient = inject(QueryClient);
  private readonly postsApiService = inject(PostsApiService);
  private readonly postCommentsApiService = inject(PostCommentsApiService);

  private readonly slug = injectParam<string>(PATH_PARAM_POST_SLUG);

  readonly postQuery = injectQuery(() => ({
    queryKey: POST_KEYS.post(this.slug()),
    queryFn: () => lastValueFrom(this.postsApiService.readOne(this.slug())),
    enabled: !!this.slug(),
  }));

  readonly comments = injectQuery(() => ({
    queryKey: POST_COMMENTS_KEYS.post(this.slug()),
    queryFn: () =>
      lastValueFrom(
        this.postCommentsApiService.read(this.slug(), {
          $sort: [
            {
              field: 'created',
              order: 'DESC',
            },
          ],
        })
      ),
    enabled: !!this.slug(),
  }));

  readonly commentMutation = injectMutation(() => ({
    mutationFn: (content: string) =>
      lastValueFrom(
        this.postCommentsApiService.create(
          this.slug(),
          createPayload({
            businessType: 'post',
            businessIdentifier: this.slug(),
            content,
          })
        )
      ),
    onSuccess: () => {
      this.toastService.success({
        message: 'Comment created successfully',
      });
      this.queryClient.invalidateQueries({
        queryKey: POST_COMMENTS_KEYS.post(this.slug()),
      });
    },
  }));
}
