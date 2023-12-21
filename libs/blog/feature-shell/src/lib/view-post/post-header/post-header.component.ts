import {
  ChangeDetectionStrategy,
  Component,
  Input,
  booleanAttribute,
} from '@angular/core';
import { PostDto } from '@eam-js/blog/api';
import { SkeletonModule } from '@eam-js/components/skeleton';

@Component({
  selector: 'post-header',
  standalone: true,
  imports: [SkeletonModule],
  templateUrl: './post-header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostHeaderComponent {
  @Input({ required: true }) post: PostDto | null = null;
  @Input({ transform: booleanAttribute }) loading = false;
}
