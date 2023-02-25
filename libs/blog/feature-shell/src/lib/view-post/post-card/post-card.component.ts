import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { PostDto } from '@eam-js/blog/api';
import { SkeletonModule } from '@eam-js/components/skeleton';
import { LetModule } from '@ngrx/component';

@Component({
  selector: 'post-card',
  standalone: true,
  imports: [CommonModule, LetModule, MatDividerModule, SkeletonModule],
  templateUrl: './post-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostCardComponent {
  @Input() loading? = false;
  @Input() post: PostDto | null = null;
}
