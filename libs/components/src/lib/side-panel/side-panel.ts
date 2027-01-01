import { CdkDragMove, DragDropModule } from '@angular/cdk/drag-drop';
import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  contentChild,
  Directive,
  inject,
  Injector,
  input,
  linkedSignal,
  PLATFORM_ID,
  TemplateRef,
} from '@angular/core';
import { WINDOW } from '@vuestra/core/common';

const defaultHeight = 400;
const defaultWidth = 400;

export type SidePanelPosition = 'left' | 'right' | 'top' | 'bottom';

@Directive({ selector: 'ng-template[vxHeadless]' })
export class SidePanelHeadless {
  readonly templateRef = inject(TemplateRef);
}

/**
 * A resizable panel at an edge of the page. By default, it slides over the
 * page; with `docked`, it takes its own space beside the content.
 *
 * @example
 * <div class="flex">
 *   <div class="min-w-0 flex-1">Content</div>
 *   <vx-side-panel docked opened position="right">Details</vx-side-panel>
 * </div>
 */
@Component({
  selector: 'vx-side-panel',
  imports: [DragDropModule, NgTemplateOutlet],
  template: `
    @if (opened()) {
      <div
        class="side-panel-container flex"
        [animate.enter]="enterAnimation()"
        [animate.leave]="leaveAnimation()"
        [class]="containerClass()"
        [style]="panelStyle()"
      >
        <div
          cdkDrag
          class="resizer shrink-0"
          [class]="locationClass()"
          (cdkDragMoved)="onDragMoved($event)"
        ></div>

        <!-- relative, so that absolutely positioned content scrolls along -->
        <div class="relative min-h-0 min-w-0 flex-1 overflow-auto">
          @if (headlessTemplate(); as headlessTemplate) {
            <ng-container [ngTemplateOutlet]="headlessTemplate.templateRef" />
          } @else {
            <ng-content />
          }
        </div>
      </div>
    }
  `,
  styles: [
    `
      .side-panel-container {
        background-color: var(--side-panel-background);
        color: var(--side-panel-foreground);
        position: absolute;
        z-index: 1000;
      }

      .side-panel-container.left {
        top: 0;
        bottom: 0;
        left: 0;
        box-shadow: 2px 2px 4px var(--side-panel-shadow-color);
        min-width: 400px;
      }

      .side-panel-container.right {
        top: 0;
        bottom: 0;
        right: 0;
        box-shadow: -2px 2px 4px var(--side-panel-shadow-color);
        min-width: 400px;
      }

      .side-panel-container.top {
        top: 0;
        left: 0;
        right: 0;
        box-shadow: 2px 2px 4px var(--side-panel-shadow-color);
        min-height: 400px;
      }

      .side-panel-container.bottom {
        bottom: 0;
        left: 0;
        right: 0;
        box-shadow: 2px -2px 4px var(--side-panel-shadow-color);
        min-height: 400px;
      }

      .side-panel-container.docked {
        position: relative;
        z-index: auto;
        flex-shrink: 0;
        background-color: transparent;
        color: inherit;
        box-shadow: none;
        min-width: min(320px, 100%);
        /* leaves the content the width of a column of a board */
        max-width: max(320px, calc(100% - 340px));
      }

      .side-panel-container.docked.left {
        border-right: 1px solid var(--border);
      }

      .side-panel-container.docked.right {
        border-left: 1px solid var(--border);
      }

      .resizer {
        border-width: 2px;
        border-color: transparent;
        border-style: solid;
        transition: border-color 1s ease;
        z-index: 1010;
      }

      .resizer:hover {
        border-color: var(--side-panel-resizer-color);
      }

      .resizer.left,
      .resizer.right {
        cursor: ew-resize;
      }

      .resizer.top,
      .resizer.bottom {
        cursor: ns-resize;
      }

      .side-panel-enter-left {
        animation: slide-in-from-left 300ms cubic-bezier(0, 0, 0.2, 1);
      }

      .side-panel-leave-left {
        animation: slide-in-from-left 300ms cubic-bezier(0.4, 0, 1, 1) reverse;
      }

      .side-panel-enter-top {
        animation: slide-in-from-top 300ms cubic-bezier(0, 0, 0.2, 1);
      }

      .side-panel-leave-top {
        animation: slide-in-from-top 300ms cubic-bezier(0.4, 0, 1, 1) reverse;
      }

      .side-panel-enter-right {
        animation: slide-in-from-right 300ms cubic-bezier(0, 0, 0.2, 1);
      }

      .side-panel-leave-right {
        animation: slide-in-from-right 300ms cubic-bezier(0.4, 0, 1, 1) reverse;
      }

      .side-panel-enter-bottom {
        animation: slide-in-from-bottom 300ms cubic-bezier(0, 0, 0.2, 1);
      }

      .side-panel-leave-bottom {
        animation: slide-in-from-bottom 300ms cubic-bezier(0.4, 0, 1, 1) reverse;
      }

      @keyframes slide-in-from-left {
        from {
          transform: translateX(-100%);
        }
        to {
          transform: translateX(0);
        }
      }

      @keyframes slide-in-from-top {
        from {
          transform: translateY(-100%);
        }
        to {
          transform: translateY(0);
        }
      }

      @keyframes slide-in-from-right {
        from {
          transform: translateX(100%);
        }
        to {
          transform: translateX(0);
        }
      }

      @keyframes slide-in-from-bottom {
        from {
          transform: translateY(100%);
        }
        to {
          transform: translateY(0);
        }
      }
    `,
  ],
  // carries the component tokens for the panel
  host: {
    class: 'vx-side-panel',
    // makes the panel an item of the flex row around it
    '[style.display]': "docked() ? 'contents' : null",
  },
})
export class SidePanel {
  readonly appendTo = input<string>('body');
  readonly position = input<SidePanelPosition>('left');
  readonly opened = input(false, { transform: booleanAttribute });
  /**
   * Places the panel beside the content instead of over it. The parent has to
   * be a flex row; only for the positions `left` and `right`.
   */
  readonly docked = input(false, { transform: booleanAttribute });
  readonly height = input<number>(defaultHeight);
  readonly width = input<number>(defaultWidth);

  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly injector = inject(Injector);

  protected readonly headlessTemplate = contentChild(SidePanelHeadless);

  // a docked panel moves the content, so it doesn't slide over it
  protected readonly enterAnimation = computed(() =>
    this.docked() ? '' : `side-panel-enter-${this.position()}`
  );
  protected readonly leaveAnimation = computed(() =>
    this.docked() ? '' : `side-panel-leave-${this.position()}`
  );

  protected readonly locationClass = computed(() => ({
    left: this.position() === 'left',
    right: this.position() === 'right',
    top: this.position() === 'top',
    bottom: this.position() === 'bottom',
  }));

  /** Places the resizer, the first flex item, at the edge facing the page. */
  protected readonly containerClass = computed(() => ({
    ...this.locationClass(),
    docked: this.docked(),
    'flex-row-reverse': this.position() === 'left',
    'flex-row': this.position() === 'right',
    'flex-col-reverse': this.position() === 'top',
    'flex-col': this.position() === 'bottom',
  }));

  protected readonly currentHeight = linkedSignal(this.height);
  protected readonly currentWidth = linkedSignal(this.width);

  protected readonly panelStyle = computed(() => ({
    width:
      this.position() === 'left' || this.position() === 'right'
        ? `${this.currentWidth()}px`
        : null,
    height:
      this.position() === 'top' || this.position() === 'bottom'
        ? `${this.currentHeight()}px`
        : null,
  }));

  onDragMoved(event: CdkDragMove) {
    if (!this.isBrowser) {
      return;
    }

    const window = this.injector.get(WINDOW);
    if (this.position() === 'right' || this.position() === 'left') {
      const innerWidth = window.innerWidth;
      // only a docked panel can be away from the edge of the window
      const panel = this.docked()
        ? event.source.element.nativeElement.parentElement?.getBoundingClientRect()
        : undefined;
      const width =
        this.position() === 'right'
          ? Math.max(
              (panel?.right ?? innerWidth) - event.pointerPosition.x,
              defaultWidth
            )
          : Math.max(
              event.pointerPosition.x - (panel?.left ?? 0),
              defaultWidth
            );
      this.currentWidth.set(Math.min(width, innerWidth));
    } else if (this.position() === 'bottom' || this.position() === 'top') {
      const innerHeight = window.innerHeight;
      const height =
        this.position() === 'bottom'
          ? Math.max(innerHeight - event.pointerPosition.y, defaultHeight)
          : Math.max(event.pointerPosition.y, defaultHeight);
      this.currentHeight.set(Math.min(height, innerHeight));
    }

    const element = event.source.element.nativeElement;
    element.style.transform = 'none';
  }
}
