import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatDivider } from '@angular/material/divider';
import { CommentItemList, CreateComment } from '@eam-js/comments/shared';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { PostStore } from './view-post-store';

@Component({
  selector: 'post-comments',
  imports: [
    MatCardModule,
    MatDivider,
    ApiErrorBox,
    SkeletonDirective,
    CommentItemList,
    CreateComment,
  ],
  template: `
    <div class="grid grid-nogutter">
      <div class="col-9 col-offset-1">
        <mat-card>
          <mat-card-content>
            @if (post.isSuccess()) {
              <create-comment businessType="post" [mutation]="mutation" />
            }

            <mat-divider class="my-3" />

            @if (comments.isLoading()) {
              <div
                *eamxSkeleton="
                  true;
                  repeat: 4;
                  className: 'mb-2';
                  height: '72px'
                "
              ></div>
            } @else if (comments.isError()) {
              <eamx-api-error-box [query]="comments" />
            }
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
export class PostComments {
  private readonly store = inject(PostStore);

  protected readonly post = this.store.post;
  protected readonly comments = this.store.comments;

  protected readonly mutation = this.store.commentMutation;
}
