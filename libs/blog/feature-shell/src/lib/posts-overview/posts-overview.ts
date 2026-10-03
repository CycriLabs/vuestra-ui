import { Component, inject } from '@angular/core';
import { PostsStore } from './posts-overview-store';
import { PostsList } from './ui/posts-list';

@Component({
  selector: 'posts-overview',
  imports: [PostsList],
  template: `<posts-list [view]="view()" />`,
  providers: [PostsStore],
  host: { class: 'p-3' },
})
export class PostsOverview {
  private readonly store = inject(PostsStore);

  protected readonly view = this.store.view;
}
