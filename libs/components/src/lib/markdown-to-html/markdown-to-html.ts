import { inject, Pipe, PipeTransform, SecurityContext } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { marked } from 'marked';

@Pipe({ name: 'markdownToHtml' })
export class MarkdownToHtml implements PipeTransform {
  private readonly sanitizer = inject(DomSanitizer);

  transform(value: string): string | null {
    if (!value) {
      return value;
    }

    try {
      const html = marked.parse(value) as string;
      return this.sanitizer.sanitize(SecurityContext.HTML, html);
    } catch {
      // Fallback to original value if parsing fails
      return this.sanitizer.sanitize(SecurityContext.HTML, value);
    }
  }
}
