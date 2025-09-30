import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CommentDto } from '@eam-js/comments/api';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { UserAvatarComponent } from '@eam-js/users/ui';

@Component({
  selector: 'comment-item',
  imports: [
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    DateTimeDisplayComponent,
    UserAvatarComponent,
  ],
  template: `
    <div class="grid">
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
  host: {
    class: 'd-block p-3',
  },
})
export class CommentItem {
  readonly comment = input.required<CommentDto>();
}
