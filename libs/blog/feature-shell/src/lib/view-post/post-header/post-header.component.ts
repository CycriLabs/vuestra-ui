import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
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
  post = input.required<PostDto>();
  loading = input(false, { transform: booleanAttribute });
}
