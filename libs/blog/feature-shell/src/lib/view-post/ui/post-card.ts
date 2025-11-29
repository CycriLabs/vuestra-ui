import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatDivider } from '@angular/material/divider';
import { PostDto } from '@eam-js/blog/api';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { PersonAvatarLazy } from '@eam-js/persons/shared';

@Component({
  selector: 'post-card',
  imports: [MatDivider, DateTimeDisplayComponent, PersonAvatarLazy],
  template: `
    <div class="flex flex-col gap-3">
      <div class="flex justify-between items-end">
        <person-avatar-lazy [personId]="post().creator" [showInfo]="true" />

        <eamx-date-time class="text-muted text-small" [date]="post().created" />
      </div>

      <mat-divider />

      <div [innerHTML]="post().content"></div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostCard {
  readonly post = input.required<PostDto>();
}
