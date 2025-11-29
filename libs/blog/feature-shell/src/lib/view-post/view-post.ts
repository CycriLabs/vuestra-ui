import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NotificationComponent } from '@eam-js/components/notification';
import { PostComments } from './post-comments';
import { PostCard } from './ui/post-card';
import { PostHeader } from './ui/post-header';
import { PostStore } from './view-post-store';

@Component({
  selector: 'view-post',
  imports: [NotificationComponent, PostHeader, PostCard, PostComments],
  template: `
    @if (post.isPending()) {
      <span>Loading...</span>
    } @else if (post.isError()) {
      <eamx-notification type="error">
        {{ post.error().message }}
      </eamx-notification>
    } @else if (post.isSuccess()) {
      <div class="grid grid-cols-6">
        <div class="col-span-4 col-start-2 flex flex-col gap-4">
          <post-header [post]="post.data()" />

          <post-card [post]="post.data()" />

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

  post = this.store.post;
}
