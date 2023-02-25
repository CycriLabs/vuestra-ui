import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { SkeletonModule } from '@eam-js/components/skeleton';

@Component({
  selector: 'post-comments',
  standalone: true,
  imports: [
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    SkeletonModule,
  ],
  templateUrl: './post-comments.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostCommentsComponent {}
