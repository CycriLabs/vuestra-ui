import { FocusTrap, FocusTrapFactory } from '@angular/cdk/a11y';
import { isPlatformBrowser } from '@angular/common';
import {
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  Directive,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  numberAttribute,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { WINDOW } from '@eam-js/core/common';

export type SidebarSide = 'left' | 'right';

let nextId = 0;

/**
 * Holds the state of a sidebar layout and lays out its `vx-sidebar` and
 * `vx-sidebar-inset` children in a row. Wrap every `vxSidebarTrigger` in it,
 * too.
 *
 * Above `mobileBreakpoint` the sidebar is docked next to the content and
 * pushes it aside. Below it, the sidebar opens off-canvas as a modal panel
 * over the content. Both modes keep their own open state, so a docked
 * sidebar doesn't cover the content when the viewport shrinks.
 *
 * The width is set via the `--vx-sidebar-width` CSS variable (default 16rem).
 *
 * @example
 * <vx-sidebar-provider [(open)]="open">
 *   <button vxSidebarTrigger aria-label="Toggle navigation">...</button>
 *   <vx-sidebar><nav>...</nav></vx-sidebar>
 *   <vx-sidebar-inset><main>...</main></vx-sidebar-inset>
 * </vx-sidebar-provider>
 */
@Component({
  selector: 'vx-sidebar-provider',
  template: `<ng-content />`,
  styles: `
    :host {
      display: flex;
      position: relative;
      min-height: 0;
      /* clip the off-canvas sidebar */
      overflow: hidden;
    }
  `,
  host: {
    '[attr.data-state]': 'expanded() ? "expanded" : "collapsed"',
    '[attr.data-mobile]': 'isMobile()',
  },
})
export class SidebarProvider {
  private readonly injector = inject(Injector);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Open state of the docked sidebar. */
  readonly open = model(true);
  /** Open state of the off-canvas sidebar on small viewports. */
  readonly openMobile = model(false);
  /** Viewport width in px below which the sidebar opens off-canvas. */
  readonly mobileBreakpoint = input(768, { transform: numberAttribute });

  readonly sidebarId = `vx-sidebar-${nextId++}`;
  readonly isMobile = signal(false);
  /** Whether the sidebar is visible in the current mode. */
  readonly expanded = computed(() =>
    this.isMobile() ? this.openMobile() : this.open()
  );

  constructor() {
    effect(onCleanup => {
      if (!this.isBrowser) {
        return;
      }

      const window = this.injector.get(WINDOW);
      if (typeof window.matchMedia !== 'function') {
        return;
      }

      const query = window.matchMedia(`(width < ${this.mobileBreakpoint()}px)`);
      const listener = (event: MediaQueryListEvent) =>
        this.isMobile.set(event.matches);
      this.isMobile.set(query.matches);
      query.addEventListener('change', listener);
      onCleanup(() => query.removeEventListener('change', listener));
    });
  }

  setExpanded(expanded: boolean) {
    if (this.isMobile()) {
      this.openMobile.set(expanded);
    } else {
      this.open.set(expanded);
    }
  }

  toggle() {
    this.setExpanded(!this.expanded());
  }
}

/**
 * The collapsible sidebar panel. Place it inside a `vx-sidebar-provider`.
 * Its content is hidden from assistive technology and the tab order while
 * collapsed. As off-canvas panel it traps focus, closes on Escape and on a
 * backdrop click, and returns focus to where it came from when closed.
 *
 * Styling hooks: `--vx-sidebar-background`, `--vx-sidebar-foreground`,
 * `--vx-sidebar-border` and `--vx-sidebar-shadow`.
 */
@Component({
  selector: 'vx-sidebar',
  template: `
    @if (provider.isMobile()) {
      <div
        #backdrop
        class="vx-sidebar-backdrop"
        [class.vx-sidebar-backdrop-visible]="provider.expanded()"
      ></div>
    }

    <div
      #panel
      class="vx-sidebar-panel"
      [attr.aria-modal]="modal() || null"
      [attr.role]="modal() ? 'dialog' : null"
      [id]="provider.sidebarId"
    >
      <ng-content />
    </div>
  `,
  styles: `
    :host {
      --vx-sidebar-transition-duration: 200ms;

      display: block;
      position: relative;
      z-index: 1;
      order: -1;
      flex-shrink: 0;
      width: var(--vx-sidebar-width, 16rem);
      transition: width var(--vx-sidebar-transition-duration) ease-in-out;
    }

    :host(.vx-sidebar-right) {
      order: 1;
    }

    :host(.vx-sidebar-collapsed) {
      width: 0;
    }

    .vx-sidebar-panel {
      box-sizing: border-box;
      position: absolute;
      top: 0;
      bottom: 0;
      left: 0;
      z-index: 2;
      width: var(--vx-sidebar-width, 16rem);
      overflow-y: auto;
      color: var(--vx-sidebar-foreground, var(--vx-foreground));
      background: var(--vx-sidebar-background, var(--vx-background));
      border-right: 1px solid var(--vx-sidebar-border, var(--vx-border));
      box-shadow: var(--vx-sidebar-shadow, none);
      /* show at once, so focus can move into the panel when it opens */
      transition: transform var(--vx-sidebar-transition-duration) ease-in-out;
    }

    :host(.vx-sidebar-right) .vx-sidebar-panel {
      left: auto;
      right: 0;
      border-right: none;
      border-left: 1px solid var(--vx-sidebar-border, var(--vx-border));
    }

    :host(.vx-sidebar-collapsed) .vx-sidebar-panel {
      visibility: hidden;
      transform: translateX(-100%);
      /* hide once slid out */
      transition:
        transform var(--vx-sidebar-transition-duration) ease-in-out,
        visibility 0s var(--vx-sidebar-transition-duration);
    }

    :host(.vx-sidebar-right.vx-sidebar-collapsed) .vx-sidebar-panel {
      transform: translateX(100%);
    }

    /* off-canvas: take no space, overlay the provider instead */
    :host(.vx-sidebar-mobile) {
      position: static;
      width: 0;
      transition: none;
    }

    :host(.vx-sidebar-mobile) .vx-sidebar-panel {
      box-shadow: var(
        --vx-sidebar-shadow,
        0 8px 10px -5px rgb(0 0 0 / 0.2),
        0 16px 24px 2px rgb(0 0 0 / 0.14)
      );
    }

    .vx-sidebar-backdrop {
      position: absolute;
      inset: 0;
      z-index: 1;
      background: rgb(0 0 0 / 0.4);
      opacity: 0;
      visibility: hidden;
      transition:
        opacity var(--vx-sidebar-transition-duration),
        visibility 0s var(--vx-sidebar-transition-duration);
    }

    .vx-sidebar-backdrop-visible {
      opacity: 1;
      visibility: visible;
      transition: opacity var(--vx-sidebar-transition-duration);
    }

    @media (prefers-reduced-motion: reduce) {
      :host {
        --vx-sidebar-transition-duration: 0s;
      }
    }
  `,
  host: {
    '[class.vx-sidebar-collapsed]': '!provider.expanded()',
    '[class.vx-sidebar-mobile]': 'provider.isMobile()',
    '[class.vx-sidebar-right]': 'side() === "right"',
    '(click)': 'onClick($event)',
    '(keydown.escape)': 'onEscape($event)',
  },
})
export class Sidebar {
  private readonly document = inject(DOCUMENT);
  private readonly focusTrapFactory = inject(FocusTrapFactory);
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');
  private readonly backdrop = viewChild<ElementRef<HTMLElement>>('backdrop');

  protected readonly provider = inject(SidebarProvider);

  readonly side = input<SidebarSide>('left');

  protected readonly modal = computed(
    () => this.provider.isMobile() && this.provider.expanded()
  );

  private focusTrap?: FocusTrap;
  private previouslyFocused: HTMLElement | null = null;

  constructor() {
    afterRenderEffect(() => {
      const modal = this.modal();
      const panel = this.panel().nativeElement;
      this.focusTrap ??= this.focusTrapFactory.create(panel, true);
      this.focusTrap.enabled = modal;

      if (modal) {
        this.previouslyFocused = this.document
          .activeElement as HTMLElement | null;
        this.focusTrap.attachAnchors();
        this.focusTrap.focusInitialElementWhenReady();
      } else if (this.previouslyFocused) {
        const active = this.document.activeElement;
        if (active === this.document.body || panel.contains(active)) {
          this.previouslyFocused.focus();
        }
        this.previouslyFocused = null;
      }
    });

    inject(DestroyRef).onDestroy(() => this.focusTrap?.destroy());
  }

  protected onClick(event: Event) {
    // the backdrop is pointer-only, keyboard users close via Escape
    if (event.target === this.backdrop()?.nativeElement) {
      this.provider.setExpanded(false);
    }
  }

  protected onEscape(event: Event) {
    if (this.modal()) {
      event.stopPropagation();
      this.provider.setExpanded(false);
    }
  }
}

/** The main content next to the sidebar. Takes the remaining space. */
@Component({
  selector: 'vx-sidebar-inset',
  template: `<ng-content />`,
  styles: `
    :host {
      display: block;
      position: relative;
      /* contain the stacking contexts of the content below the sidebar */
      z-index: 0;
      flex: 1 1 0;
      min-width: 0;
      overflow: auto;
    }
  `,
})
export class SidebarInset {}

/** Toggles the sidebar of the surrounding `vx-sidebar-provider`. */
@Directive({
  selector: '[vxSidebarTrigger]',
  host: {
    '[attr.aria-controls]': 'provider.sidebarId',
    '[attr.aria-expanded]': 'provider.expanded()',
    '(click)': 'provider.toggle()',
  },
})
export class SidebarTrigger {
  protected readonly provider = inject(SidebarProvider);
}
