import { untrustedMarkdownToHtml } from './untrusted-html';

const IMAGE = 'https://tracker.example/pixel.png';

function render(markdown: string): HTMLElement {
  const element = document.createElement('div');
  element.innerHTML = untrustedMarkdownToHtml(markdown, 'Image');
  return element;
}

describe('untrustedMarkdownToHtml', () => {
  it('should render Markdown', () => {
    const element = render('# Goal\n\n- **one**\n\n| a |\n|---|\n| b |');

    expect(element.querySelector('h1')?.textContent).toBe('Goal');
    expect(element.querySelector('li strong')?.textContent).toBe('one');
    expect(element.querySelector('td')?.textContent).toBe('b');
  });

  it('should keep the state of tasks readable', () => {
    const { textContent } = render('- [x] done\n- [ ] open');

    expect(textContent).toContain('☑ done');
    expect(textContent).toContain('☐ open');
  });

  it('should show an image as a link with its alternative text', () => {
    const element = render(`![Architecture](${IMAGE})`);

    const link = element.querySelector('a');
    expect(link?.textContent).toBe('Image: Architecture');
    expect(link?.getAttribute('href')).toBe(IMAGE);
    expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
    expect(element.querySelector('img')).toBeNull();
  });

  it('should show the URL of an image without alternative text', () => {
    expect(render(`![](${IMAGE})`).textContent).toContain(`Image: ${IMAGE}`);
  });

  it('should not nest links for an image inside a link', () => {
    const element = render(`[![Build](${IMAGE})](https://ci.example/)`);

    expect(element.querySelectorAll('a')).toHaveLength(1);
    expect(element.querySelector('a')?.getAttribute('href')).toBe(
      'https://ci.example/'
    );
    expect(element.textContent).toContain('Image: Build');
  });

  // everything that makes a browser load something on its own
  it.each([
    `<img src="${IMAGE}">`,
    `<img srcset="${IMAGE} 2x">`,
    `<image src="${IMAGE}">`,
    `<picture><source srcset="${IMAGE}"><img src="${IMAGE}"></picture>`,
    `<source src="${IMAGE}">`,
    `<video src="${IMAGE}" poster="${IMAGE}"></video>`,
    `<audio autoplay><source src="${IMAGE}"></audio>`,
    `<div style="background: url(${IMAGE})">x</div>`,
    `<style>body { background: url(${IMAGE}) }</style>`,
    `<table background="${IMAGE}"><tr><td background="${IMAGE}">x</td></tr></table>`,
    `<svg><image href="${IMAGE}"/><use href="${IMAGE}#a"/></svg>`,
    `<iframe src="${IMAGE}"></iframe>`,
    `<object data="${IMAGE}"></object><embed src="${IMAGE}">`,
    `<link rel="stylesheet" href="${IMAGE}">`,
    `<input type="image" src="${IMAGE}">`,
    `<meta http-equiv="refresh" content="0;url=${IMAGE}">`,
    `<noscript><p title="</noscript><img src=${IMAGE}>"></noscript>`,
    `<math><mtext><style><img src="${IMAGE}"></style></mtext></math>`,
    `<template><img src="${IMAGE}"></template>`,
  ])('should not load anything for %s', markdown => {
    const element = render(markdown);

    expect(
      element.querySelector(
        'img, picture, source, video, audio, svg, math, iframe, object, ' +
          'embed, link, style, input, meta, template, noscript'
      )
    ).toBeNull();
    for (const child of element.querySelectorAll('*')) {
      expect(['A', 'TABLE', 'TBODY', 'TR', 'TD', 'DIV', 'P']).toContain(
        child.tagName
      );
      expect(
        child
          .getAttributeNames()
          .filter(name => !['href', 'target', 'rel'].includes(name))
      ).toEqual([]);
    }
  });

  it('should remove scripts, event handlers and script links', () => {
    const element = render(
      '<script>alert(1)</script><p onclick="alert(1)">text</p>\n\n' +
        '[a](javascript:alert(1)) <a href="data:text/html,x">b</a>'
    );

    expect(element.querySelector('script')).toBeNull();
    expect(element.innerHTML).not.toContain('onclick');
    expect(element.innerHTML).not.toContain('alert');
    expect(element.querySelector('[href]')).toBeNull();
    expect(element.textContent).toContain('text');
  });

  it('should not take over classes, which could cover the page', () => {
    const element = render('<div class="fixed inset-0" id="x">text</div>');

    expect(element.querySelector('[class], [id]')).toBeNull();
    expect(element.textContent).toContain('text');
  });

  it('should keep absolute links only, as relative ones lead into the app', () => {
    const element = render('[web](https://acme.example/) [file](docs/a.md)');

    const links = [...element.querySelectorAll('a[href]')];
    expect(links.map(link => link.textContent)).toEqual(['web']);
    expect(element.textContent).toContain('file');
  });
});
