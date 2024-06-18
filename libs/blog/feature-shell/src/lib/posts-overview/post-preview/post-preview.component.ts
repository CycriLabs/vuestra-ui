import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { RouterModule } from '@angular/router';
import { PostDto } from '@eam-js/blog/api';
import { AvatarComponent } from '@eam-js/components/avatar';
import { TruncatePipe } from '@eam-js/components/truncate';

@Component({
  selector: 'post-preview',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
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
  @Input({ required: true }) post: PostDto | null = null;
}
