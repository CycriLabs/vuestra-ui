import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatDivider } from '@angular/material/divider';
import { PostDto } from '@eam-js/blog/api';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';

@Component({
  selector: 'post-card',
  imports: [MatDivider, DateTimeDisplayComponent],
  template: `
    <div class="grid grid-nogutter mb-2">
      <div class="col-1 col-offset-1"></div>
      <div class="col-7">
        <eamx-date-time class="d-block text-end mb-2" [date]="post().created" />

        <mat-divider class="mb-2" />

        <div [innerHTML]="post().content"></div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostCardComponent {
  readonly post = input.required<PostDto>();
}
