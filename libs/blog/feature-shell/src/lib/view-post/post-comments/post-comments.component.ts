import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CommentDto, CreateCommentDto, PostDto } from '@eam-js/blog/api';
import { DateTimeDisplayModule } from '@eam-js/components/date-time-display';
import { SkeletonModule } from '@eam-js/components/skeleton';
import { UserAvatarComponent } from '@eam-js/users/ui';

@Component({
  selector: 'post-comments',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatCardModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    DateTimeDisplayModule,
    SkeletonModule,
    UserAvatarComponent,
  ],
  templateUrl: './post-comments.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostCommentsComponent {
  @Input({ required: true }) post: PostDto | null = null;
  @Input() comments: CommentDto[] = [];

  @Output() create = new EventEmitter<CreateCommentDto>();

  onComment(content: string) {
    if (this.post) {
      this.create.emit({
        businessType: 'post',
        businessIdentifier: this.post?.slug,
        content,
      });
    }
  }
}
