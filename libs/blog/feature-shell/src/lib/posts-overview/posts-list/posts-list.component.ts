import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PostDto } from '@eam-js/blog/api';
import { NotificationComponent } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import {
  ViewContainerComponent,
  ViewState,
} from '@eam-js/components/view-container';
import { PostPreviewComponent } from '../post-preview/post-preview.component';

@Component({
  selector: 'posts-list',
  imports: [
    NotificationComponent,
    SkeletonDirective,
    ViewContainerComponent,
    PostPreviewComponent,
  ],
  template: `
    <eamx-view-container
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
        <eamx-notification type="info">No posts available</eamx-notification>
      </ng-template>

      <ng-template #loadingTmp>
        <div
          *eamxSkeleton="true; repeat: 4; className: 'mb-2'; height: '72px'"
        ></div>
      </ng-template>

      <ng-template #errorTmp let-v="view">
        <eamx-notification type="error">{{ v.error }}</eamx-notification>
      </ng-template>
    </eamx-view-container>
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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostsListComponent {
  readonly view = input.required<ViewState<PostDto[]>>();
}
