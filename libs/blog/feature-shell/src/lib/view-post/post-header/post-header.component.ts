import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PostDto } from '@eam-js/blog/api';

@Component({
  selector: 'post-header',
  template: `
    <section>
      <div class="grid grid-nogutter">
        <div class="col-9 col-offset-1">
          <h1 class="mat-h1">
            {{ post().title }}
          </h1>
          <!--<ul>add some labels here</ul>-->
        </div>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostHeaderComponent {
  readonly post = input.required<PostDto>();
}
