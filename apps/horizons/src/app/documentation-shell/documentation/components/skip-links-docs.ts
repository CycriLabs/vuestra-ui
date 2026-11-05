import { Component } from '@angular/core';
import { SkipLink, SkipLinks } from '@vuestra/components/skip-links';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [DemoComponents, SkipLinks],
  template: `
    <demo-container>
      <demo-title>Skip Links Component</demo-title>
      <demo-description>
        The <code>vx-skip-links</code> component lets keyboard users bypass
        repeated content and jump directly to the main regions of a page (WCAG
        2.1 SC 2.4.1 Bypass Blocks). The links are visually hidden until they
        receive keyboard focus.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <div class="flex w-full flex-col gap-3">
          <p class="text-sm">
            Click into this box, then press <code>Tab</code> to reveal the skip
            links. Activating a link moves focus to the region below.
          </p>
          <div class="rounded border p-2" tabindex="0">Start here</div>

          <vx-skip-links label="Demo skip links" [links]="links" />

          <header
            class="focus:ring-ring rounded border p-4 focus:ring-2"
            id="demo-header"
            tabindex="-1"
          >
            Header
          </header>
          <nav
            aria-label="Demo navigation"
            class="focus:ring-ring rounded border p-4 focus:ring-2"
            id="demo-navigation"
            tabindex="-1"
          >
            Navigation
          </nav>
          <section
            class="focus:ring-ring rounded border p-4 focus:ring-2"
            id="demo-main"
          >
            Main content (made focusable on activation)
          </section>
        </div>
      </demo-section>

      <demo-section id="integration" title="Layout Integration">
        <docs-code-block language="html" [code]="example" />
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>links</code>: SkipLink[] (required) - Targets to render, each
            with the <code>target</code> element ID and a <code>label</code>. No
            markup is rendered for an empty list.
          </li>
          <li>
            <code>label</code>: string - Accessible name of the surrounding
            <code>nav</code> landmark (default: <code>Skip links</code>)
          </li>
        </ul>
        <p class="mt-2">Guidelines:</p>
        <ul>
          <li>
            Place the component as the first focusable element of the layout.
          </li>
          <li>
            Use semantic landmarks (<code>header</code>, <code>nav</code>,
            <code>main</code>) with unique IDs as targets.
          </li>
          <li>
            Add <code>tabindex="-1"</code> to non-interactive targets. The
            component adds it on activation if missing.
          </li>
          <li>
            Only list targets that are currently rendered and visible, e.g. omit
            the navigation when the sidebar is closed.
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class SkipLinksDocs {
  protected readonly links: SkipLink[] = [
    { target: 'demo-main', label: 'Skip to main content' },
    { target: 'demo-navigation', label: 'Skip to navigation' },
    { target: 'demo-header', label: 'Skip to header' },
  ];

  protected readonly example = `<vx-skip-links [links]="[
  { target: 'main-content', label: 'Skip to main content' },
  { target: 'app-navigation', label: 'Skip to navigation' },
]" />

<header id="app-header" tabindex="-1">...</header>
<nav aria-label="Primary" id="app-navigation" tabindex="-1">...</nav>
<main id="main-content" tabindex="-1"><router-outlet /></main>`;
}
