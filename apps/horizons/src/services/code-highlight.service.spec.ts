import { SecurityContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { CodeHighlightService } from './code-highlight.service';

describe('CodeHighlightService', () => {
  let service: CodeHighlightService;
  let toHtml: (html: SafeHtml) => string;

  beforeEach(() => {
    service = TestBed.inject(CodeHighlightService);
    const sanitizer = TestBed.inject(DomSanitizer);
    // unwraps the trusted value
    toHtml = html => sanitizer.sanitize(SecurityContext.HTML, html) ?? '';
  });

  it('highlights TypeScript with the colors of both themes', async () => {
    const html = toHtml(
      await service.highlight({ code: 'const a = 1;\n', language: 'ts' })
    );

    expect(html).toContain(
      'class="shiki shiki-themes github-light github-dark'
    );
    expect(html).toContain('--shiki-light:');
    expect(html).toContain('--shiki-dark:');
    expect(html).toContain('>const</span>');
  });

  it('highlights Angular templates', async () => {
    const html = toHtml(
      await service.highlight({
        code: '@if (open()) { <vx-button (click)="close()" /> }',
        language: 'html',
      })
    );

    expect(html).toContain('>@if</span>');
    expect(html).toContain('>vx-button</span>');
  });

  it('escapes the code', async () => {
    const html = toHtml(
      await service.highlight({ code: '<b>bold</b>', language: 'text' })
    );

    expect(html).toContain('&#x3C;b>bold&#x3C;/b>');
    expect(html).not.toContain('<b>');
  });

  it('reuses the result for the same code, language and theme', () => {
    const options = { code: 'a {}', language: 'css' } as const;

    expect(service.highlight(options)).toBe(service.highlight(options));
    expect(service.highlight({ ...options, language: 'text' })).not.toBe(
      service.highlight(options)
    );
  });

  it('uses the light theme for the dark mode if no dark theme is given', async () => {
    const html = toHtml(
      await service.highlight({
        code: '{}',
        language: 'json',
        theme: { light: 'github-light' },
      })
    );

    expect(html).toContain('shiki-themes github-light github-light');
  });
});
