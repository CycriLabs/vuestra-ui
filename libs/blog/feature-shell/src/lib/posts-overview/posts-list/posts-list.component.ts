import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { PostDto } from '@eam-js/blog/api';
import { NotificationModule } from '@eam-js/components/notification';
import { SkeletonModule } from '@eam-js/components/skeleton';
import {
  ViewContainerModule,
  ViewState,
} from '@eam-js/components/view-container';
import { PostPreviewComponent } from '../post-preview/post-preview.component';

@Component({
  selector: 'posts-list',
  standalone: true,
  imports: [
    CommonModule,
    NotificationModule,
    SkeletonModule,
    ViewContainerModule,
    PostPreviewComponent,
  ],
  templateUrl: './posts-list.component.html',
  styleUrls: ['./posts-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostsListComponent {
  @Input({ required: true }) view: ViewState<PostDto[]> | null = null;
}
