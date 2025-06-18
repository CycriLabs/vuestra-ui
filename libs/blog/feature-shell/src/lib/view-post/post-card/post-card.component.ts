import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatDivider } from '@angular/material/divider';
import { PostDto } from '@eam-js/blog/api';

@Component({
  selector: 'post-card',
  imports: [DatePipe, MatDivider],
  template: `
    <div class="grid grid-nogutter mb-2">
      <div class="col-1 col-offset-1"></div>
      <div class="col-7">
        <time class="d-block text-end mb-2" [attr.datetime]="post().created">
          {{ post().created | date }}
        </time>

        <mat-divider class="mb-2" />

        <div [innerHTML]="post().content"></div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostCardComponent {
  post = input.required<PostDto>();
}
