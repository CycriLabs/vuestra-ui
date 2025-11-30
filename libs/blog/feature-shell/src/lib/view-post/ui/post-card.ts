import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PostDto } from '@eam-js/blog/api';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { DividerComponent } from '@eam-js/components/divider';
import { PersonAvatarLazy } from '@eam-js/persons/shared';

@Component({
  selector: 'post-card',
  imports: [DividerComponent, DateTimeDisplayComponent, PersonAvatarLazy],
  template: `
    <div class="flex flex-col gap-3">
      <div class="flex items-end justify-between">
        <person-avatar-lazy [personId]="post().creator" [showInfo]="true" />

        <eamx-date-time class="text-muted text-small" [date]="post().created" />
      </div>

      <eamx-divider length="100%" />

      <div [innerHTML]="post().content"></div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostCard {
  readonly post = input.required<PostDto>();
}
