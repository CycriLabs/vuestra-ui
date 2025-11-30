import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommentDto } from '@eam-js/comments/api';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { PersonAvatarLazy } from '@eam-js/persons/shared';

@Component({
  selector: 'comment-item',
  imports: [DateTimeDisplayComponent, PersonAvatarLazy],
  template: `
    <div class="flex items-center gap-3 p-2">
      <person-avatar-lazy [personId]="comment().creator" />

      <div class="flex flex-col gap-1">
        <eamx-date-time
          class="text-muted text-small"
          [date]="comment().created"
        />

        {{ comment().content }}
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommentItem {
  readonly comment = input.required<CommentDto>();
}
