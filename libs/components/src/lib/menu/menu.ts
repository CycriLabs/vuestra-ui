import { Menu, MenuItem, MenuTrigger } from '@angular/aria/menu';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { DomPortal } from '@angular/cdk/portal';
import {
  afterEveryRender,
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  untracked,
} from '@angular/core';
import { Icon } from '../icon/icon';
import { MENU_CLASSES, MENU_POSITIONS, SUBMENU_POSITIONS } from './menu-utils';

/**
 * A popup list of actions, built on the `@angular/aria` menu primitives.
 *
 * The menu stays hidden until its trigger (or parent item, for submenus)
 * expands it; it is then moved into an overlay next to that element. Pick a
 * handler via `(itemSelected)`, which emits the `value` of the chosen item,
 * including items of nested submenus.
 *
 * Reference the menu with `#ref="ngMenu"` to connect it to a trigger.
 *
 * @example
 * <button vx-button [vxMenuTrigger]="actions">Actions</button>
 * <vx-menu #actions="ngMenu" (itemSelected)="run($event)">
 *   <div vxMenuItem value="edit">Edit</div>
 *   <div vxMenuItem value="delete" variant="destructive">Delete</div>
 * </vx-menu>
 */
@Component({
  selector: 'vx-menu',
  template: '<ng-content />',
  hostDirectives: [
    {
      directive: Menu,
      inputs: ['wrap', 'disabled', 'typeaheadDelay', 'expansionDelay'],
      outputs: ['itemSelected'],
    },
  ],
  host: {
    class: MENU_CLASSES.panel,
    '[class.hidden]': '!open()',
  },
})
export class UIMenu {
  private readonly menu = inject(Menu);
  private readonly overlay = inject(Overlay);
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  private overlayRef: OverlayRef | null = null;
  private readonly portal = new DomPortal(this.elementRef);

  /** Open while connected to an expanded trigger or parent item. */
  protected readonly open = computed(
    () => !!this.menu.parent() && this.menu.visible()
  );

  constructor() {
    effect(() => {
      const origin = this.menu.parent()?.element;
      const open = this.open();
      untracked(() => (open && origin ? this.attach(origin) : this.detach()));
    });

    // The aria pattern focuses the first/last item as soon as the menu
    // expands, while it is still hidden, and re-focuses a menu's active item
    // whenever the DOM inside it changes, e.g. when a submenu is attached to
    // it. Running in the read phase lets the opened menu reclaim focus last.
    afterRenderEffect({
      read: () => {
        const parent = this.menu.parent();
        if (!parent || !this.open()) {
          return;
        }
        const items = this.menu._items();
        if (parent instanceof MenuItem) {
          parent.parent?._items();
        }
        untracked(() => {
          const active = items.find(item => item.active())?.element;
          const focused = document.activeElement;
          if (
            active &&
            focused !== active &&
            (focused === parent.element || focused === document.body)
          ) {
            active.focus();
          }
        });
      },
    });

    inject(DestroyRef).onDestroy(() => this.detach());
  }

  private attach(origin: HTMLElement) {
    if (this.overlayRef) {
      return;
    }
    // The aria pattern closes a menu once focus leaves its DOM subtree, so
    // submenus are rendered as inline popovers inside their parent menu.
    const isSubmenu = this.menu.parent() instanceof MenuItem;
    this.overlayRef = this.overlay.create({
      panelClass: 'vx-menu-panel',
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
      usePopover: isSubmenu || undefined,
      positionStrategy: this.overlay
        .position()
        .flexibleConnectedTo(origin)
        .withPositions(isSubmenu ? SUBMENU_POSITIONS : MENU_POSITIONS)
        .withPopoverLocation(isSubmenu ? 'inline' : 'global')
        .withFlexibleDimensions(false)
        .withPush(false)
        .withViewportMargin(8),
    });
    this.overlayRef.attach(this.portal);
  }

  private detach() {
    this.overlayRef?.dispose();
    this.overlayRef = null;
  }
}

/**
 * Opens an `vx-menu` on click, Enter, Space or the arrow keys. Combine it
 * with `vx-button` or any other focusable element.
 */
@Directive({
  selector: '[vxMenuTrigger]',
  host: {
    role: 'button',
    // Disabled triggers stay focusable, so they only get `aria-disabled`.
    class: 'aria-disabled:pointer-events-none aria-disabled:opacity-50',
  },
  hostDirectives: [
    {
      directive: MenuTrigger,
      inputs: ['menu: vxMenuTrigger', 'disabled: vxMenuTriggerDisabled'],
    },
  ],
})
export class UIMenuTrigger {}

/**
 * An entry of an `vx-menu`. Set `submenu` to a nested `vx-menu` to make
 * it open that menu instead of being selectable. Set `role` to
 * `menuitemradio` or `menuitemcheckbox` together with `aria-checked` for
 * items that show a choice.
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: '[vxMenuItem]',
  imports: [Icon],
  template: `
    <ng-content />
    @if (item.hasPopup()) {
      <vx-icon
        aria-hidden="true"
        class="text-muted-foreground ml-auto"
        size="s"
      >
        chevron_right
      </vx-icon>
    }
  `,
  hostDirectives: [
    {
      directive: MenuItem,
      inputs: ['value', 'disabled', 'searchTerm', 'submenu', 'role'],
    },
  ],
  host: {
    class: MENU_CLASSES.item,
    '[attr.data-variant]': 'variant()',
  },
})
export class UIMenuItem {
  protected readonly item = inject(MenuItem);
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly variant = input<'default' | 'destructive'>('default');

  /** Last search term derived from the label, to tell it from a bound one. */
  private derivedSearchTerm = '';

  constructor() {
    // Type-ahead matches against `searchTerm`; default it to the visible label.
    afterEveryRender({
      read: () => {
        const current = this.item.searchTerm();
        if (current && current !== this.derivedSearchTerm) {
          return;
        }
        const label = labelOf(this.elementRef.nativeElement);
        if (label !== current) {
          this.derivedSearchTerm = label;
          this.item.searchTerm.set(label);
        }
      },
    });
  }
}

/** Text of an item without icon ligatures. */
function labelOf(element: HTMLElement): string {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let label = '';
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.parentElement?.closest('vx-icon')) {
      label += node.textContent;
    }
  }
  return label.replace(/\s+/g, ' ').trim();
}

/** A horizontal line between groups of menu items. */
@Component({
  selector: 'vx-menu-separator',
  template: '',
  host: {
    class: MENU_CLASSES.separator,
    role: 'separator',
  },
})
export class UIMenuSeparator {}

/** A non-interactive heading above a group of menu items. */
@Component({
  selector: 'vx-menu-label',
  template: '<ng-content />',
  host: {
    class: MENU_CLASSES.label,
    role: 'presentation',
  },
})
export class UIMenuLabel {}
