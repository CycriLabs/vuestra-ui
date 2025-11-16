import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PostsList } from './ui/posts-list';
import { PostsStore } from './posts-overview-store';

@Component({
  selector: 'posts-overview',
  imports: [PostsList],
  template: `<posts-list [view]="view()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [PostsStore],
  host: { class: 'p-3' },
})
export class PostsOverview {
  private readonly store = inject(PostsStore);

  protected readonly view = this.store.view;
}
