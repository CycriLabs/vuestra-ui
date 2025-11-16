import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { RouterLink } from '@angular/router';
import { PostDto } from '@eam-js/blog/api';
import { TruncatePipe } from '@eam-js/components/truncate';
import { PersonAvatarLazy } from '@eam-js/persons/shared';

@Component({
  selector: 'post-preview',
  imports: [
    DatePipe,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    TruncatePipe,
    PersonAvatarLazy,
  ],
  template: `
    <mat-card>
      <mat-card-header>
        <person-avatar-lazy mat-card-avatar [personId]="post().creator" />

        <mat-card-title>
          <a [routerLink]="[post().slug]"> {{ post().title }}</a>
        </mat-card-title>
        <mat-card-subtitle>{{ post().created | date }}</mat-card-subtitle>
      </mat-card-header>

      @if (post().image) {
        <img mat-card-image [alt]="post().title" [src]="post().image" />
      }

      <mat-card-content>
        <p>{{ post().content || '' | truncate: 160 }}</p>
      </mat-card-content>

      <mat-card-actions align="end">
        <button disabled mat-button>LIKE</button>
        <button disabled mat-button>SHARE</button>
      </mat-card-actions>
    </mat-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostPreview {
  readonly post = input.required<PostDto>();
}
