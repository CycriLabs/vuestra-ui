import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

@Injectable({ providedIn: 'root' })
export class BlogApi extends ApiUrlBuilder {
  static readonly context = 'blog/posts';

  constructor() {
    super(BlogApi.context);
  }

  get commands() {
    return {
      postComments: (slug: string) => this.command().build(`${slug}/comments`),
    };
  }

  get queries() {
    return {
      base: () => this.query().build(),
      post: (slug: string) => this.query().build(slug),
      postComments: (slug: string) => this.query().build(`${slug}/comments`),
    };
  }
}
