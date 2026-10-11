import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PostDto } from '@eam-js/blog/api';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { TruncatePipe } from '@eam-js/components/truncate';
import { PersonAvatarLazy } from '@eam-js/persons/shared';
import { TranslocoDatePipe } from '@eam-js/core/l10n';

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
    <eamx-card>
      <eamx-card-header>
        <!-- TODO: Card Avatar support missing -->
        <person-avatar-lazy [personId]="post().creator" />

        <eamx-card-title>
          <a [routerLink]="[post().slug]"> {{ post().title }}</a>
        </eamx-card-title>
        <eamx-card-subtitle>{{
          post().created
            | translocoDate: { dateStyle: 'medium', timeStyle: 'short' }
        }}</eamx-card-subtitle>
      </eamx-card-header>

      <eamx-card-content>
        @if (post().image) {
          <img [alt]="post().title" [src]="post().image" />
        }

        <p>{{ post().content || '' | truncate: 160 }}</p>
      </eamx-card-content>

      <eamx-card-footer align="end">
        <button disabled eamxButton>LIKE</button>
        <button disabled eamxButton>SHARE</button>
      </eamx-card-footer>
    </eamx-card>
  `,
})
export class PostPreview {
  readonly post = input.required<PostDto>();
}
