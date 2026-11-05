import { Component, input } from '@angular/core';
import { CommentDto } from '@vuestra/comments/api';
import { CommentItem } from '../comment-item/comment-item';

@Component({
  selector: 'comment-item-list',
  imports: [CommentItem],
  template: ` @for (comment of comments(); track comment.id) {
    <comment-item [comment]="comment" />
  }`,
})
export class CommentItemList {
  readonly comments = input.required<CommentDto[]>();
}
