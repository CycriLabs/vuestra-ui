import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PostsListComponent } from './posts-list/posts-list.component';
import { PostsStore } from './posts-overview.store';

@Component({
  selector: 'posts-overview',
  imports: [PostsListComponent],
  template: `<posts-list [view]="view()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'p-3' },
  providers: [PostsStore],
})
export class PostsOverviewComponent {
  private readonly store = inject(PostsStore);

  protected readonly view = this.store.view;
}
