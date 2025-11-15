import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NotificationComponent } from '@eam-js/components/notification';
import { PostCardComponent } from './post-card/post-card.component';
import { PostCommentsComponent } from './post-comments.component';
import { PostHeaderComponent } from './post-header/post-header.component';
import { PostStore } from './view-post.store';

@Component({
  selector: 'view-post',
  imports: [
    NotificationComponent,
    PostHeaderComponent,
    PostCardComponent,
    PostCommentsComponent,
  ],
  template: `
    @if (post.isPending()) {
      <span>Loading...</span>
    } @else if (post.isError()) {
      <eamx-notification type="error">
        {{ post.error().message }}
      </eamx-notification>
    } @else if (post.isSuccess()) {
      <post-header class="d-block p-3" [post]="post.data()" />

      <post-card [post]="post.data()" />

      <post-comments />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [PostStore],
  host: { class: 'p-3 overflow-auto' },
})
export class ViewPostComponent {
  private readonly store = inject(PostStore);

  post = this.store.post;
}
