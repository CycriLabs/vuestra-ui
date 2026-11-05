import { Component, input } from '@angular/core';
import { PostDto } from '@vuestra/blog/api';
import { NotificationBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import {
  ViewContainerComponent,
  ViewState,
} from '@vuestra/components/view-container';
import { PostPreview } from './post-preview';

@Component({
  selector: 'posts-list',
  imports: [
    NotificationBox,
    SkeletonDirective,
    ViewContainerComponent,
    PostPreview,
  ],
  template: `
    <vx-view-container
      [emptyTmp]="emptyTmp"
      [errorTmp]="errorTmp"
      [loadingTmp]="loadingTmp"
      [view]="view()"
      [viewTmp]="viewTmp"
    >
      <ng-template #viewTmp let-v="view">
        <div class="post-masonry">
          @for (post of v.data; track post.slug) {
            <post-preview class="item" [post]="post" />
          }
        </div>
      </ng-template>

      <ng-template #emptyTmp>
        <vx-notification-box type="info">
          No posts available
        </vx-notification-box>
      </ng-template>

      <ng-template #loadingTmp>
        <div
          *vxSkeleton="true; repeat: 4; className: 'mb-2'; height: '72px'"
        ></div>
      </ng-template>

      <ng-template #errorTmp let-v="view">
        <vx-notification-box type="error">
          {{ v.error }}
        </vx-notification-box>
      </ng-template>
    </vx-view-container>
  `,
  styles: [
    `
      .post-masonry {
        columns: 4 250px;
        column-gap: 1rem;
      }

      .item {
        margin: 0 1rem 1rem 0;
        display: inline-block;
        width: 100%;
      }
    `,
  ],
})
export class PostsList {
  readonly view = input.required<ViewState<PostDto[]>>();
}
