import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PostsListComponent } from './posts-list/posts-list.component';
import { PostsOverviewStore } from './posts-overview.store';

@Component({
  standalone: true,
  imports: [CommonModule, PostsListComponent],
  selector: 'posts-overview',
  templateUrl: 'posts-overview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'p-3' },
  providers: [PostsOverviewStore],
})
export class PostsOverviewComponent {
  view$ = this.store.view$;

  constructor(private readonly store: PostsOverviewStore) {}
}
