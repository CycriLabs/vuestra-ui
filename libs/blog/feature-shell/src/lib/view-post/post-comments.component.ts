import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatDivider } from '@angular/material/divider';
import { CreateCommentDto } from '@eam-js/comments/api';
import { CommentItemList, CreateComment } from '@eam-js/comments/shared';
import { PostStore } from './view-post.store';

@Component({
  selector: 'post-comments',
  imports: [MatCardModule, MatDivider, CommentItemList, CreateComment],
  template: `
    <div class="grid grid-nogutter">
      <div class="col-9 col-offset-1">
        <mat-card>
          <mat-card-content>
            @if (post.isSuccess()) {
              <create-comment
                businessType="post"
                [businessIdentifier]="post.data().slug"
                [error]="mutation.error()?.message || ''"
                [loading]="mutation.isPending()"
                (createComment)="createComment($event)"
                (resetState)="mutation.reset()"
              />
            }

            <mat-divider class="my-3" />

            @if (comments.isSuccess()) {
              <comment-item-list [comments]="comments.data().data" />
            }
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostCommentsComponent {
  private readonly store = inject(PostStore);

  protected readonly post = this.store.post;
  protected readonly comments = this.store.comments;

  protected readonly mutation = this.store.commentMutation;

  createComment(payload: CreateCommentDto) {
    if (this.post.isSuccess()) {
      this.store.commentMutation.mutate(payload);
    }
  }
}
