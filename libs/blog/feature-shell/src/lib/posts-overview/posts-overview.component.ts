import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  standalone: true,
  selector: 'posts-overview',
  templateUrl: 'posts-overview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostsOverviewComponent {}
