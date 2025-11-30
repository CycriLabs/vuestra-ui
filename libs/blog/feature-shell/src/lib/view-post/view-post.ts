import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ApiErrorBox } from '@eam-js/components/notification';
import { PostComments } from './post-comments';
import { PostCard } from './ui/post-card';
import { PostHeader } from './ui/post-header';
import { PostStore } from './view-post-store';

@Component({
  selector: 'view-post',
  imports: [ApiErrorBox, PostHeader, PostCard, PostComments],
  template: `
    @if (postQuery.isPending()) {
      <span>Loading...</span>
    } @else if (postQuery.isError()) {
      <eamx-api-error-box [query]="postQuery" />
    } @else if (postQuery.isSuccess()) {
      <div class="grid grid-cols-6">
        <div class="col-span-4 col-start-2 flex flex-col gap-4">
          <post-header [post]="postQuery.data()" />

          <post-card [post]="postQuery.data()" />

          <post-comments />
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [PostStore],
  host: { class: 'p-3 overflow-auto' },
})
export class ViewPost {
  private readonly store = inject(PostStore);

  protected readonly postQuery = this.store.postQuery;
}
