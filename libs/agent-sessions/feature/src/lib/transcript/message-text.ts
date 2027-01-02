import { Component, input } from '@angular/core';
import { UntrustedMarkdown } from '../shared/untrusted-markdown';
import { LongText } from './long-text';

/** Longest message in characters that is shown as Markdown. */
const MAX_MARKDOWN = 20_000;

/** The text of a message: Markdown, or plain text if it is very long. */
@Component({
  selector: 'message-text',
  imports: [LongText, UntrustedMarkdown],
  template: `
    @if (text().length > maxMarkdown) {
      <long-text [text]="text()" />
    } @else {
      <untrusted-markdown [content]="text()" />
    }
  `,
  host: { class: 'block' },
})
export class MessageText {
  readonly text = input.required<string>();

  protected readonly maxMarkdown = MAX_MARKDOWN;
}
