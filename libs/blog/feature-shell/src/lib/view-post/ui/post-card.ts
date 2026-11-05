import { Component, input } from '@angular/core';
import { PostDto } from '@vuestra/blog/api';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { Divider } from '@vuestra/components/divider';
import { PersonAvatarLazy } from '@vuestra/persons/shared';

@Component({
  selector: 'post-card',
  imports: [Divider, DateTimeDisplayComponent, PersonAvatarLazy],
  template: `
    <div class="flex flex-col gap-3">
      <div class="flex items-end justify-between">
        <person-avatar-lazy [personId]="post().creator" [showInfo]="true" />

        <vx-date-time
          class="text-muted-foreground text-xs"
          [date]="post().created"
        />
      </div>

      <vx-divider length="100%" />

      <div [innerHTML]="post().content"></div>
    </div>
  `,
})
export class PostCard {
  readonly post = input.required<PostDto>();
}
