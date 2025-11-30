import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommentItemList, CreateComment } from '@eam-js/comments/shared';
import { CardImports } from '@eam-js/components/card';
import { DividerComponent } from '@eam-js/components/divider';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { PostStore } from './view-post-store';

@Component({
  selector: 'post-comments',
  imports: [
    ApiErrorBox,
    ...CardImports,
    DividerComponent,
    SkeletonDirective,
    CommentItemList,
    CreateComment,
  ],
  template: `
    <eamx-card>
      <eamx-card-content>
        <div class="flex flex-col gap-3">
          @if (postQuery.isSuccess()) {
            <create-comment businessType="post" [mutation]="mutation" />
          }

          <eamx-divider />

          @if (comments.isLoading()) {
            <div
              *eamxSkeleton="true; repeat: 4; className: 'mb-2'; height: '72px'"
            ></div>
          } @else if (comments.isError()) {
            <eamx-api-error-box [query]="comments" />
          }

          @if (comments.isSuccess()) {
            <comment-item-list [comments]="comments.data().data" />
          }
        </div>
      </eamx-card-content>
    </eamx-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostComments {
  private readonly store = inject(PostStore);

  protected readonly postQuery = this.store.postQuery;
  protected readonly comments = this.store.comments;

  protected readonly mutation = this.store.commentMutation;
}
