import { Clipboard } from '@angular/cdk/clipboard';
import {
  Component,
  computed,
  inject,
  injectAsync,
  input,
  resource,
} from '@angular/core';
import { Button } from '@eam-js/components/button';
import { ToastService } from '@eam-js/components/toast';
import type { DocsCodeLanguage, DocsCodeTheme } from './docs-code-block.types';

const LANGUAGE_LABELS: Record<DocsCodeLanguage, string> = {
  ts: 'TypeScript',
  html: 'HTML',
  css: 'CSS',
  json: 'JSON',
  bash: 'Bash',
  text: 'Text',
};

/**
 * A highlighted code snippet of the docs, with the language (or a `label`,
 * e.g. a file name) and a button to copy the code. Shows the plain code until
 * the highlighted HTML is there, or if highlighting fails.
 *
 * @example
 * ```html
 * <docs-code-block language="ts" [code]="example" />
 * ```
 */
@Component({
  selector: 'docs-code-block',
  imports: [Button],
  template: `
    <div class="flex items-center justify-between gap-2 border-b px-4 py-1.5">
      <span class="vx-text-muted-xs font-medium" data-test="label">
        {{ resolvedLabel() }}
      </span>
      <button
        data-test="copy"
        size="sm"
        variant="outline"
        vxButton
        [attr.aria-label]="'Copy ' + resolvedLabel() + ' code'"
        (click)="copy()"
      >
        Copy
      </button>
    </div>
    <div class="overflow-x-auto p-4">
      @if (highlighted.hasValue()) {
        <div [innerHTML]="highlighted.value()"></div>
      } @else {
        <pre><code>{{ code() }}</code></pre>
      }
    </div>
  `,
  host: {
    class: 'docs-code-block bg-muted block rounded-lg text-sm',
    '[attr.data-language]': 'language()',
  },
})
export class DocsCodeBlock {
  private readonly clipboard = inject(Clipboard);
  private readonly toastService = inject(ToastService);
  // loads the service, and with it Shiki, in a lazy chunk on first use
  private readonly highlighter = injectAsync(() =>
    import('../../services/code-highlight.service').then(
      m => m.CodeHighlightService
    )
  );

  readonly code = input.required<string>();
  readonly language = input<DocsCodeLanguage>('ts');
  readonly theme = input<DocsCodeTheme>();
  /** Shown instead of the language, e.g. a file name. */
  readonly label = input<string>();

  protected readonly resolvedLabel = computed(
    () => this.label() ?? LANGUAGE_LABELS[this.language()]
  );

  protected readonly highlighted = resource({
    params: () => ({
      code: this.code(),
      language: this.language(),
      theme: this.theme(),
    }),
    loader: async ({ params }) => (await this.highlighter()).highlight(params),
  });

  protected copy(): void {
    if (this.clipboard.copy(this.code())) {
      this.toastService.success({ message: 'Copied to the clipboard.' });
    }
  }
}
