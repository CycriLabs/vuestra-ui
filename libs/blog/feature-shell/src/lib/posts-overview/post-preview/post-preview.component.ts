import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { RouterLink } from '@angular/router';
import { PostDto } from '@eam-js/blog/api';
import { AvatarComponent } from '@eam-js/components/avatar';
import { TruncatePipe } from '@eam-js/components/truncate';
import { DatePipe, UpperCasePipe } from '@angular/common';

@Component({
  selector: 'post-preview',
  standalone: true,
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
  styleUrls: ['./post-preview.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostPreviewComponent {
  post = input<PostDto | null>(null);
}
