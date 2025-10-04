import { DatePipe, UpperCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { RouterLink } from '@angular/router';
import { PostDto } from '@eam-js/blog/api';
import { AvatarComponent } from '@eam-js/components/avatar';
import { TruncatePipe } from '@eam-js/components/truncate';

@Component({
  selector: 'post-preview',
  imports: [
    DatePipe,
    UpperCasePipe,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    AvatarComponent,
    TruncatePipe,
  ],
  template: `
    <mat-card>
      <mat-card-header>
        <eamx-avatar
          mat-card-avatar
          shape="circle"
          size="l"
          [label]="(post().creator[0] | uppercase) || undefined"
        />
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
export class PostPreviewComponent {
  readonly post = input.required<PostDto>();
}
