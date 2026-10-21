import { Component, DOCUMENT, inject, input } from '@angular/core';

export interface SkipLink {
  /** ID of the element to move focus to. */
  readonly target: string;
  readonly label: string;
}

/**
 * Bypass blocks (WCAG 2.1 SC 2.4.1): links that let keyboard users jump to
 * the main regions of a page. The links are visually hidden until focused,
 * so place the component as the first focusable element of the layout.
 *
 * Activating a link moves focus to the target element. Non-focusable targets
 * receive `tabindex="-1"` so they can be focused programmatically.
 *
 * @example
 * <vx-skip-links [links]="[{ target: 'main-content', label: 'Skip to main content' }]" />
 * ...
 * <main id="main-content" tabindex="-1">...</main>
 */
@Component({
  selector: 'vx-skip-links',
  template: `
    @if (links().length) {
      <nav class="vx-skip-links" [attr.aria-label]="label()">
        <ul>
          @for (link of links(); track link.target) {
            <li>
              <a
                class="vx-skip-link"
                [href]="'#' + link.target"
                (click)="skipTo($event, link.target)"
              >
                {{ link.label }}
              </a>
            </li>
          }
        </ul>
      </nav>
    }
  `,
  styles: `
    .vx-skip-links ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .vx-skip-link {
      position: fixed;
      top: 0.5rem;
      left: 0.5rem;
      z-index: 1000;
      padding: 0.5rem 1rem;
      border-radius: 0.375rem;
      color: var(--vx-primary);
      background: var(--vx-background);
      box-shadow: 0 2px 8px 0 rgba(0, 0, 0, 0.3);
      font-weight: 600;
      text-decoration: underline;
      outline: 2px solid var(--vx-ring);
      outline-offset: 2px;
    }

    /* visually hidden, but kept in the accessibility tree and tab order */
    .vx-skip-link:not(:focus) {
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
      border: 0;
      outline: none;
      box-shadow: none;
    }
  `,
})
export class SkipLinks {
  private readonly document = inject(DOCUMENT);

  readonly links = input.required<SkipLink[]>();
  readonly label = input('Skip links');

  protected skipTo(event: Event, id: string) {
    const target = this.document.getElementById(id);
    if (!target) {
      return;
    }

    // Handle the jump ourselves: with <base href="/"> a bare fragment link
    // would resolve to the root URL and trigger a navigation.
    event.preventDefault();
    if (target.tabIndex < 0 && !target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
    }
    target.focus();
  }
}
