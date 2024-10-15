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
  standalone: true,
  imports: [
    NotificationComponent,
    SkeletonDirective,
    ViewContainerComponent,
    PostPreviewComponent,
  ],
  templateUrl: './posts-list.component.html',
  styleUrls: ['./posts-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostsListComponent {
  view = input.required<ViewState<PostDto[]>>();
}
