import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PostDto } from '@eam-js/blog/api';

@Component({
  selector: 'post-header',
  template: `
    <section>
      <h1 class="mat-h1">
        {{ post().title }}
      </h1>
      <!--<ul>add some labels here</ul>-->
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostHeader {
  readonly post = input.required<PostDto>();
}
