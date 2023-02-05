import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { SkeletonModule } from '@eam-js/components/skeleton';
import { LetModule } from '@ngrx/component';
import { ViewPostStore } from './view-post.store';

@Component({
  selector: 'view-post',
  standalone: true,
  imports: [
    CommonModule,
    LetModule,
    MatButtonModule,
    MatCardModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    SkeletonModule,
  ],
  templateUrl: './view-post.component.html',
  styleUrls: ['./view-post.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'p-3 overflow-auto' },
  providers: [ViewPostStore],
})
export class ViewPostComponent {
  post$ = this.store.entity$;
  loading$ = this.store.loading$;

  constructor(private readonly store: ViewPostStore) {}
}
