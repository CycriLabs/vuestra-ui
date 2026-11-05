import { Component, inject } from '@angular/core';
import { CommentItemList, CreateComment } from '@vuestra/comments/shared';
import { CardImports } from '@vuestra/components/card';
import { Divider } from '@vuestra/components/divider';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { PostStore } from './view-post-store';

@Component({
  selector: 'post-comments',
  imports: [
    ApiErrorBox,
    CardImports,
    Divider,
    SkeletonDirective,
    CommentItemList,
    CreateComment,
  ],
  template: `
    <vx-card>
      <vx-card-content>
        <div class="flex flex-col gap-3">
          @if (postQuery.isSuccess()) {
            <create-comment businessType="post" [mutation]="mutation" />
          }

          <vx-divider />

          @if (comments.isLoading()) {
            <div
              *vxSkeleton="true; repeat: 4; className: 'mb-2'; height: '72px'"
            ></div>
          } @else if (comments.isError()) {
            <vx-api-error-box [query]="comments" />
          }

          @if (comments.isSuccess()) {
            <comment-item-list [comments]="comments.data().data" />
          }
        </div>
      </vx-card-content>
    </vx-card>
  `,
})
export class PostComments {
  private readonly store = inject(PostStore);

  protected readonly postQuery = this.store.postQuery;
  protected readonly comments = this.store.comments;

  protected readonly mutation = this.store.commentMutation;
}
