import { Component, computed, input } from '@angular/core';

/** The text with the parts that match the query marked. */
@Component({
  selector: 'vx-command-highlight',
  // a flex container drops the whitespace between the parts
  template: `
    @for (part of parts(); track $index) {
      @if (part.match) {
        <mark
          class="bg-transparent font-semibold whitespace-pre text-inherit underline"
          [textContent]="part.text"
        ></mark>
      } @else {
        <span class="whitespace-pre" [textContent]="part.text"></span>
      }
    }
  `,
  host: { class: 'flex min-w-0' },
})
export class CommandHighlight {
  readonly text = input.required<string>();
  readonly query = input('');

  protected readonly parts = computed(() => {
    const text = this.text();
    const query = this.query().trim().toLocaleLowerCase();
    if (!query) {
      return [{ text, match: false }];
    }
    const parts: { text: string; match: boolean }[] = [];
    const lower = text.toLocaleLowerCase();
    let start = 0;
    let found = lower.indexOf(query);
    while (found !== -1) {
      if (found > start) {
        parts.push({ text: text.slice(start, found), match: false });
      }
      parts.push({
        text: text.slice(found, found + query.length),
        match: true,
      });
      start = found + query.length;
      found = lower.indexOf(query, start);
    }
    if (start < text.length) {
      parts.push({ text: text.slice(start), match: false });
    }
    return parts;
  });
}
