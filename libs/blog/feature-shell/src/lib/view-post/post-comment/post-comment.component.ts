import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CommentDto } from '@eam-js/blog/api';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { UserAvatarComponent } from '@eam-js/users/ui';

@Component({
  selector: 'post-comment',
  imports: [
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    DateTimeDisplayComponent,
    UserAvatarComponent,
  ],
  template: `
    <div class="grid p-3">
      <div class="col-fixed">
        <user-avatar [user]="{ id: '', name: comment().creator }" />
      </div>

      <div class="col">
        <div>
          {{ comment().creator }}
          <eamx-date-time class="text-muted" [date]="comment().created" />
        </div>

        {{ comment().content }}
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostCommentComponent {
  comment = input.required<CommentDto>();
}
