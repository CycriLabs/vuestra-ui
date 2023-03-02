import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CreateCommentDto } from '@eam-js/blog/api';
import { LetModule, PushModule } from '@ngrx/component';
import { PostCardComponent } from './post-card/post-card.component';
import { PostCommentsComponent } from './post-comments/post-comments.component';
import { PostHeaderComponent } from './post-header/post-header.component';
import { ViewPostStore } from './view-post.store';

@Component({
  selector: 'view-post',
  standalone: true,
  imports: [
    LetModule,
    PushModule,
    PostHeaderComponent,
    PostCardComponent,
    PostCommentsComponent,
  ],
  templateUrl: './view-post.component.html',
  styleUrls: ['./view-post.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'p-3 overflow-auto' },
  providers: [ViewPostStore],
})
export class ViewPostComponent {
  post$ = this.store.entity$;
  comments$ = this.store.comments$;
  loading$ = this.store.loading$;

  constructor(private readonly store: ViewPostStore) {}

  createComment(comment: CreateCommentDto) {
    this.store.createComment$(comment);
  }
}
