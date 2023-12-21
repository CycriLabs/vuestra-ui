import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Input,
  booleanAttribute,
} from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { PostDto } from '@eam-js/blog/api';
import { SkeletonModule } from '@eam-js/components/skeleton';
import { LetDirective } from '@ngrx/component';

@Component({
  selector: 'post-card',
  standalone: true,
  imports: [CommonModule, LetDirective, MatDividerModule, SkeletonModule],
  templateUrl: './post-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostCardComponent {
  @Input({ required: true }) post: PostDto | null = null;
  @Input({ transform: booleanAttribute }) loading = false;
}
