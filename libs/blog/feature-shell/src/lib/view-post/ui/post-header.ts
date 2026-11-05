import { Component, input } from '@angular/core';
import { PostDto } from '@vuestra/blog/api';

@Component({
  selector: 'post-header',
  template: `
    <section>
      <h1 class="text-4xl">
        {{ post().title }}
      </h1>
      <!--<ul>add some labels here</ul>-->
    </section>
  `,
})
export class PostHeader {
  readonly post = input.required<PostDto>();
}
