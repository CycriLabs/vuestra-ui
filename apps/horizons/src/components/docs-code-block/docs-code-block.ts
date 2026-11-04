import { Component, injectAsync, input, resource } from '@angular/core';
import type { DocsCodeLanguage, DocsCodeTheme } from './docs-code-block.types';

/**
 * A highlighted code snippet of the docs. Shows the plain code until the
 * highlighted HTML is there, or if highlighting fails.
 *
 * @example
 * ```html
 * <docs-code-block language="ts" [code]="example" />
 * ```
 */
@Component({
  selector: 'docs-code-block',
  template: `
    @if (highlighted.hasValue()) {
      <div [innerHTML]="highlighted.value()"></div>
    } @else {
      <pre><code>{{ code() }}</code></pre>
    }
  `,
  host: {
    class:
      'docs-code-block bg-muted block overflow-x-auto rounded-lg p-4 text-sm',
    '[attr.data-language]': 'language()',
  },
})
export class DocsCodeBlock {
  // loads the service, and with it Shiki, in a lazy chunk on first use
  private readonly highlighter = injectAsync(() =>
    import('../../services/code-highlight.service').then(
      m => m.CodeHighlightService
    )
  );

  readonly code = input.required<string>();
  readonly language = input<DocsCodeLanguage>('ts');
  readonly theme = input<DocsCodeTheme>();

  protected readonly highlighted = resource({
    params: () => ({
      code: this.code(),
      language: this.language(),
      theme: this.theme(),
    }),
    loader: async ({ params }) => (await this.highlighter()).highlight(params),
  });
}
