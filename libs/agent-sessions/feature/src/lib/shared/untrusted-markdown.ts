import {
  Component,
  input,
  Pipe,
  PipeTransform,
  ViewEncapsulation,
} from '@angular/core';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { untrustedMarkdownToHtml } from './untrusted-html';

/** Pure, so the Markdown is only converted when it changes. */
@Pipe({ name: 'untrustedMarkdownToHtml' })
class UntrustedMarkdownToHtml implements PipeTransform {
  transform(markdown: string, imageLabel: string): string {
    return untrustedMarkdownToHtml(markdown, imageLabel);
  }
}

/**
 * Shows Markdown that was not written by a user, e.g. by an agent. It runs no
 * scripts and sends no request to other servers: images are shown as links.
 *
 * @example
 * <untrusted-markdown [content]="session.handoffSummary" />
 */
@Component({
  selector: 'untrusted-markdown',
  imports: [TranslocoPipe, UntrustedMarkdownToHtml],
  template: `
    <div
      [innerHTML]="
        content() | untrustedMarkdownToHtml: ('agentSessions.image' | transloco)
      "
    ></div>
  `,
  styles: `
    .untrusted-markdown {
      > div > :first-child {
        margin-top: 0;
      }
      > div > :last-child {
        margin-bottom: 0;
      }
      h1,
      h2,
      h3,
      h4,
      h5,
      h6 {
        margin: 1.25rem 0 0.5rem;
        font-weight: 600;
      }
      h1 {
        font-size: 1.25rem;
      }
      h2 {
        font-size: 1.125rem;
      }
      p,
      ul,
      ol,
      pre,
      blockquote,
      table,
      details {
        margin: 0.5rem 0;
      }
      ul {
        list-style: disc;
        padding-left: 1.25rem;
      }
      ol {
        list-style: decimal;
        padding-left: 1.25rem;
      }
      a {
        color: var(--primary-text);
        text-decoration: underline;
      }
      code {
        font-family: monospace;
        font-size: 0.85em;
        padding: 0.1rem 0.25rem;
        border-radius: 0.25rem;
        background-color: var(--muted);
      }
      pre {
        overflow-x: auto;
        padding: 0.75rem;
        border-radius: 0.5rem;
        background-color: var(--muted);

        code {
          padding: 0;
          background: none;
        }
      }
      blockquote {
        padding-left: 0.75rem;
        border-left: 3px solid var(--border);
      }
      table {
        display: block;
        overflow-x: auto;
      }
      th,
      td {
        padding: 0.25rem 0.5rem;
        border: 1px solid var(--border);
      }
      hr {
        margin: 1rem 0;
      }
    }
  `,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'untrusted-markdown block text-sm leading-6 break-words' },
})
export class UntrustedMarkdown {
  readonly content = input.required<string>();
}
