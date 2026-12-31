import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { UntrustedMarkdown } from './untrusted-markdown';

const IMAGE = 'https://tracker.example/pixel.png';

describe('UntrustedMarkdown', () => {
  // the whole component, as the sanitizer of Angular is part of the protection
  function render(content: string): HTMLElement {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { agentSessions: { image: 'Image' } } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
    });
    const fixture = TestBed.createComponent(UntrustedMarkdown);
    fixture.componentRef.setInput('content', content);
    fixture.detectChanges();
    return fixture.nativeElement.firstElementChild;
  }

  it('should render Markdown', () => {
    const element = render('# Goal\n\n- **one**\n\n| a |\n|---|\n| b |');

    expect(element.querySelector('h1')?.textContent).toBe('Goal');
    expect(element.querySelector('li strong')?.textContent).toBe('one');
    expect(element.querySelector('td')?.textContent).toBe('b');
  });

  it('should keep the state of tasks readable', () => {
    const { textContent } = render('- [x] done\n- [ ] open');

    expect(textContent).toMatch(/☑\s+done/);
    expect(textContent).toMatch(/☐\s+open/);
  });

  it.each([
    ['inline', `![Plan <b>](${IMAGE})`],
    ['by reference', `![Plan <b>][plan]\n\n[plan]: ${IMAGE}`],
    ['in a table', `| a |\n|---|\n| ![Plan <b>](${IMAGE}) |`],
  ])('should show an image %s as a link', (_, markdown) => {
    const element = render(markdown);

    const link = element.querySelector('a');
    expect(link?.textContent).toBe('Image: Plan <b>');
    expect(link?.getAttribute('href')).toBe(IMAGE);
    expect(link?.getAttribute('target')).toBe('_blank');
    expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
    expect(element.querySelector('img, b')).toBeNull();
  });

  it('should show the URL of an image without alternative text', () => {
    expect(render(`![](${IMAGE})`).textContent).toContain(`Image: ${IMAGE}`);
  });

  it('should keep the target of a link around an image', () => {
    const element = render(`[![Build](${IMAGE})](https://ci.example/)`);

    const links = element.querySelectorAll('a');
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute('href')).toBe('https://ci.example/');
    expect(links[0].textContent).toBe('Image: Build');
  });

  it('should not load an image in emphasis inside of a link', () => {
    const element = render(`[**![Build](${IMAGE})**](https://ci.example/)`);

    expect(element.querySelector('img')).toBeNull();
    expect(element.textContent).toContain('Image: Build');
  });

  // everything that makes a browser load or run something on its own
  it.each([
    `<img src="${IMAGE}" onerror="alert(1)">`,
    `text <img srcset="${IMAGE} 2x"> text`,
    `<picture><source srcset="${IMAGE}"><img src="${IMAGE}"></picture>`,
    `<video src="${IMAGE}" poster="${IMAGE}"></video>`,
    `<div style="background: url(${IMAGE})">x</div>`,
    `<style>body { background: url(${IMAGE}) }</style>`,
    `<table background="${IMAGE}"><tr><td>x</td></tr></table>`,
    `<svg><image href="${IMAGE}"/></svg>`,
    `<iframe src="${IMAGE}"></iframe>`,
    `<link rel="stylesheet" href="${IMAGE}">`,
    `<script>alert(1)</script>`,
    `<pre><img src="${IMAGE}"></pre>`,
    `<!-- --><img src="${IMAGE}">`,
    `- a\n\n  <img src="${IMAGE}">`,
    `> <img src="${IMAGE}">`,
    `| a |\n|---|\n| <img src="${IMAGE}"> |`,
  ])('should show HTML as text: %s', markdown => {
    const element = render(markdown);

    const allowed = 'p, ul, li, blockquote, table, thead, tbody, tr, th, td, a';
    for (const child of element.querySelectorAll('*')) {
      expect(child.matches(allowed)).toBe(true);
      // URLs in the text may become links
      expect(
        child
          .getAttributeNames()
          .filter(name => !['href', 'target', 'rel'].includes(name))
      ).toEqual([]);
    }
    expect(element.textContent).toContain('<');
  });

  it('should keep placeholders readable', () => {
    expect(render('Open /agent-sessions/<id>').textContent).toContain(
      '/agent-sessions/<id>'
    );
  });

  it.each([
    'javascript:alert(1)',
    'JavaScript:alert(1)',
    'java&#9;script:alert(1)',
  ])('should not link to %s', url => {
    const href = render(`[a](${url})`).querySelector('a')?.getAttribute('href');

    expect(href ?? 'unsafe:').toMatch(/^unsafe:/);
  });
});
