import { DatePipe } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { PostDto } from '@eam-js/blog/api';
import { SkeletonDirective } from '@eam-js/components/skeleton';

@Component({
  selector: 'post-card',
  standalone: true,
  imports: [DatePipe, MatDividerModule, SkeletonDirective],
  templateUrl: './post-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostCardComponent {
  post = input.required<PostDto>();
  loading = input(false, { transform: booleanAttribute });
}
