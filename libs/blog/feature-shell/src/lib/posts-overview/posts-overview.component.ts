import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PostsListComponent } from './posts-list/posts-list.component';
import { PostsOverviewStore } from './posts-overview.store';
import { toSignal } from '@angular/core/rxjs-interop';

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
  #store = inject(PostsOverviewStore);

  view = this.#store.view;
}
