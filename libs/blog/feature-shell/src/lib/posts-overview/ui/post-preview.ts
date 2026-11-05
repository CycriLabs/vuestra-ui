import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PostDto } from '@vuestra/blog/api';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { TruncatePipe } from '@vuestra/components/truncate';
import { PersonAvatarLazy } from '@vuestra/persons/shared';
import { TranslocoDatePipe } from '@vuestra/core/l10n';

@Component({
  selector: 'post-preview',
  imports: [
    TranslocoDatePipe,
    RouterLink,
    Button,
    CardImports,
    TruncatePipe,
    PersonAvatarLazy,
  ],
  template: `
    <vx-card>
      <vx-card-header>
        <!-- TODO: Card Avatar support missing -->
        <person-avatar-lazy [personId]="post().creator" />

        <vx-card-title>
          <a [routerLink]="[post().slug]"> {{ post().title }}</a>
        </vx-card-title>
        <vx-card-subtitle>{{
          post().created
            | translocoDate: { dateStyle: 'medium', timeStyle: 'short' }
        }}</vx-card-subtitle>
      </vx-card-header>

      <vx-card-content>
        @if (post().image) {
          <img [alt]="post().title" [src]="post().image" />
        }

        <p>{{ post().content || '' | truncate: 160 }}</p>
      </vx-card-content>

      <vx-card-footer align="end">
        <button disabled vxButton>LIKE</button>
        <button disabled vxButton>SHARE</button>
      </vx-card-footer>
    </vx-card>
  `,
})
export class PostPreview {
  readonly post = input.required<PostDto>();
}
