import { Clipboard } from '@angular/cdk/clipboard';
import {
  Component,
  computed,
  DestroyRef,
  inject,
  injectAsync,
  input,
  resource,
  signal,
} from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import type { DocsCodeLanguage, DocsCodeTheme } from './docs-code-block.types';

/** How long the copy button shows "Copied". */
const COPIED_DURATION = 2000;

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
  imports: [Button, Icon],
  template: `
    <div class="flex items-center justify-between gap-2 border-b px-4 py-1.5">
      <span class="text-muted-foreground text-xs font-medium" data-test="label">
        {{ resolvedLabel() }}
      </span>
      <button
        data-test="copy"
        size="sm"
        variant="outline"
        vxButton
        [attr.aria-label]="'Copy ' + resolvedLabel() + ' code'"
        [class.text-success]="copied()"
        (click)="copy()"
      >
        @if (copied()) {
          <vx-icon size="s">check</vx-icon>
          Copied
        } @else {
          Copy
        }
      </button>
      <span aria-live="polite" class="sr-only">
        {{ copied() ? 'Copied to the clipboard' : '' }}
      </span>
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
  private copiedTimeout?: ReturnType<typeof setTimeout>;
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

  protected readonly copied = signal(false);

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

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.copiedTimeout));
  }

  /** Copies the code and shows "Copied" for a moment. */
  protected copy(): void {
    if (!this.clipboard.copy(this.code())) {
      return;
    }
    this.copied.set(true);
    clearTimeout(this.copiedTimeout);
    this.copiedTimeout = setTimeout(
      () => this.copied.set(false),
      COPIED_DURATION
    );
  }
}
