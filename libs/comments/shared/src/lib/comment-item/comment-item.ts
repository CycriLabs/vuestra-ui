import { Component, input } from '@angular/core';
import { CommentDto } from '@vuestra/comments/api';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { PersonAvatarLazy } from '@vuestra/persons/shared';

@Component({
  selector: 'comment-item',
  imports: [DateTimeDisplayComponent, PersonAvatarLazy],
  template: `
    <div class="flex items-center gap-3 p-2">
      <person-avatar-lazy [personId]="comment().creator" />

      <div class="flex flex-col gap-1">
        <vx-date-time
          class="text-muted-foreground text-xs"
          [date]="comment().created"
        />

        {{ comment().content }}
      </div>
    </div>
  `,
})
export class CommentItem {
  readonly comment = input.required<CommentDto>();
}
