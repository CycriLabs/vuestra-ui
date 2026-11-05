import { computed, inject, Injectable } from '@angular/core';
import { PostDto } from '@vuestra/blog/api';
import { POST_KEYS, PostsApiService } from '@vuestra/blog/data-access';
import { ViewState } from '@vuestra/components/view-container';
import { injectQuery } from '@vuestra/core/http';
import { lastValueFrom } from 'rxjs';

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
