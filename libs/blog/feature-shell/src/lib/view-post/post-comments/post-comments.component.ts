import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CommentDto, CreateCommentDto, PostDto } from '@eam-js/blog/api';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { UserAvatarComponent } from '@eam-js/users/ui';

@Component({
  selector: 'post-comments',
  standalone: true,
  imports: [
    MatButtonModule,
    MatCardModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    DateTimeDisplayComponent,
    SkeletonDirective,
    UserAvatarComponent,
  ],
  templateUrl: './post-comments.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostCommentsComponent {
  post = input.required<PostDto>();
  comments = input<CommentDto[]>([]);

  create = output<CreateCommentDto>();

  onComment(content: string) {
    if (this.post()) {
      this.create.emit({
        businessType: 'post',
        businessIdentifier: this.post()?.slug,
        content,
      });
    }
  }
}
