import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CreateCommentDto } from '@eam-js/blog/api';
import { LetDirective, PushPipe } from '@ngrx/component';
import { PostCardComponent } from './post-card/post-card.component';
import { PostCommentsStore } from './post-comments.store';
import { PostCommentsComponent } from './post-comments/post-comments.component';
import { PostHeaderComponent } from './post-header/post-header.component';
import { ViewPostStore } from './view-post.store';

@Component({
  selector: 'view-post',
  standalone: true,
  imports: [
    LetDirective,
    PushPipe,
    PostHeaderComponent,
    PostCardComponent,
    PostCommentsComponent,
  ],
  templateUrl: './view-post.component.html',
  styleUrls: ['./view-post.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'p-3 overflow-auto' },
  providers: [ViewPostStore, PostCommentsStore],
})
export class ViewPostComponent {
  post$ = this.postStore.entity$;
  comments$ = this.commentsStore.entity$;
  loading$ = this.postStore.loading$;

  constructor(
    private readonly postStore: ViewPostStore,
    private readonly commentsStore: PostCommentsStore
  ) {}

  createComment(comment: CreateCommentDto) {
    this.commentsStore.create$(comment);
  }
}
