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
  templateUrl: './post-preview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostPreviewComponent {
  readonly post = input.required<PostDto>();
}
