import {
  booleanAttribute,
  Component,
  computed,
  Directive,
  inject,
  input,
} from '@angular/core';
import { RouterLinkActive } from '@angular/router';

/**
 * Navigation bar that looks like a tab list, but whose items are links. The
 * content is rendered by a `<router-outlet>` instead of tab panels.
 *
 * Semantically this is a `<nav>` landmark with links (`aria-current="page"` on
 * the active one) and not a `tablist`, as WAI-ARIA tabs are meant for in-page
 * panels and not for navigating between URLs.
 *
 * @example
 * <nav vx-tab-nav-bar aria-label="Project">
 *   <a vxTabLink routerLink="details">Details</a>
 *   <a vxTabLink routerLink="issues">Issues</a>
 * </nav>
 * <router-outlet />
 *
 * Use `variant="underline"` for a flat bar that marks the active link with an
 * underline, e.g. as menubar inside a page heading.
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'nav[vx-tab-nav-bar]',
  template: `<ng-content />`,
  host: {
    '[class]': 'variantClasses()',
    '[class.self-start]': `alignTabs() === 'start'`,
    '[class.self-center]': `alignTabs() === 'center'`,
    '[class.self-end]': `alignTabs() === 'end'`,
    '[class.w-full]': 'stretchTabs()',
  },
})
export class UITabNavBar {
  readonly alignTabs = input<'start' | 'center' | 'end'>('start');
  readonly stretchTabs = input(false, { transform: booleanAttribute });
  readonly variant = input<'segmented' | 'underline'>('segmented');

  protected readonly variantClasses = computed(() =>
    this.variant() === 'underline'
      ? 'vx-tabs flex w-fit items-end gap-1'
      : 'vx-tabs text-muted-foreground flex w-fit items-center rounded-(--tabs-radius) bg-(--tabs-background) p-(--tabs-padding)'
  );
}

/**
 * A link inside an `vx-tab-nav-bar`. Must be combined with `routerLink`.
 */
@Directive({
  selector: 'a[vxTabLink]',
  host: {
    class:
      'text-foreground/60 hover:text-foreground aria-[current=page]:text-foreground focus-visible:outline-ring flex cursor-pointer items-center justify-center gap-1.5 text-sm font-medium whitespace-nowrap focus-visible:rounded-lg focus-visible:outline-2 focus-visible:-outline-offset-4 aria-disabled:pointer-events-none aria-disabled:opacity-50',
    '[class]': 'variantClasses()',
    '[class.flex-1]': 'navBar.stretchTabs()',
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.tabindex]': 'disabled() ? -1 : null',
  },
  hostDirectives: [
    {
      directive: RouterLinkActive,
      inputs: ['routerLinkActiveOptions'],
    },
  ],
})
export class UITabLink {
  protected readonly navBar = inject(UITabNavBar);

  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly variantClasses = computed(() =>
    this.navBar.variant() === 'underline'
      ? 'aria-[current=page]:border-(--tabs-underline) border-b-2 border-transparent px-3 pt-2 pb-2.5'
      : 'aria-[current=page]:border-(--tabs-active-border) aria-[current=page]:bg-(--tabs-active-background) aria-[current=page]:shadow-(--tabs-active-shadow) rounded-(--tabs-tab-radius) border border-transparent px-2 py-1'
  );

  constructor() {
    inject(RouterLinkActive).ariaCurrentWhenActive = 'page';
  }
}
