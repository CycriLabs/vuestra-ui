import { computed, inject, Injectable } from '@angular/core';
import { PostDto } from '@eam-js/blog/api';
import { PostsApiService } from '@eam-js/blog/data-access';
import { ViewState } from '@eam-js/components/view-container';
import { injectQuery } from '@eam-js/core/http';
import { lastValueFrom } from 'rxjs';

export const POST_KEYS = {
  all: () => ['posts'] as const,
};

@Injectable()
export class PostsStore {
  private readonly service = inject(PostsApiService);

  readonly posts = injectQuery(() => ({
    queryKey: POST_KEYS.all(),
    queryFn: () => lastValueFrom(this.service.read()),
  }));
  readonly view = computed<ViewState<PostDto[]>>(() => ({
    loaded: this.posts.isFetched(),
    loading: this.posts.isLoading(),
    error: this.posts.error()?.message,
    data: this.posts.data()?.data || [],
  }));
}
