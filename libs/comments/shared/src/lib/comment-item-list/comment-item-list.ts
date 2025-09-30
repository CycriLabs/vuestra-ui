import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommentDto } from '@eam-js/comments/api';
import { CommentItem } from '../comment-item/comment-item';

@Component({
  selector: 'comment-item-list',
  imports: [CommentItem],
  template: ` @for (comment of comments(); track comment.id) {
    <comment-item [comment]="comment" />
  }`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommentItemList {
  readonly comments = input.required<CommentDto[]>();
}
