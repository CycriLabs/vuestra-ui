/* eslint-disable max-lines */
import { CdkDragMove, DragDropModule } from '@angular/cdk/drag-drop';
import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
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
import { WINDOW } from '@eam-js/core/common';

const defaultHeight = 400;
const defaultWidth = 400;

export type SidePanelPosition = 'left' | 'right' | 'top' | 'bottom';

@Directive({ selector: 'ng-template[headless]' })
export class SidePanelHeadless {
  readonly templateRef = inject(TemplateRef);
}

@Component({
  selector: 'eamx-side-panel',
  imports: [DragDropModule, NgTemplateOutlet],
  template: `
    @if (opened()) {
      <div
        class="side-panel-container"
        [animate.enter]="enterAnimation()"
        [animate.leave]="leaveAnimation()"
        [class]="locationClass()"
        [style]="panelStyle()"
      >
        <div
          cdkDrag
          class="resizer"
          [class]="locationClass()"
          [style]="resizerStyle()"
          (cdkDragMoved)="onDragMoved($event)"
        ></div>

        @if (headlessTemplate(); as headlessTemplate) {
          <ng-container [ngTemplateOutlet]="headlessTemplate.templateRef" />
        } @else {
          <ng-content />
        }
      </div>
    }
  `,
  styles: [
    `
      .side-panel-container {
        background-color: var(--eamx-background);
        color: var(--eamx-foreground);
        overflow: auto;
        position: absolute;
        z-index: 1000;
      }

      .side-panel-container.left {
        top: 0;
        bottom: 0;
        left: 0;
        box-shadow: rgba(0, 0, 0, 0.12) 2px 2px 4px;
        min-width: 400px;
      }

      .side-panel-container.right {
        top: 0;
        bottom: 0;
        right: 0;
        box-shadow: rgba(0, 0, 0, 0.12) -2px 2px 4px;
        min-width: 400px;
      }

      .side-panel-container.top {
        top: 0;
        left: 0;
        right: 0;
        box-shadow: 2px 2px 4px rgb(0 0 0 / 12%);
        min-height: 400px;
      }

      .side-panel-container.bottom {
        bottom: 0;
        left: 0;
        right: 0;
        box-shadow: 2px -2px 4px rgb(0 0 0 / 12%);
        min-height: 400px;
      }

      .resizer {
        position: absolute;
        display: flex;
        align-items: center;
        justify-content: center;
        border-color: transparent;
        border-style: solid;
        transition: border-color 1s ease;
        z-index: 1010;
      }

      .resizer:hover {
        border-color: rgb(0, 140, 255);
      }

      .resizer.left,
      .resizer.right {
        width: 12px;
        height: 100%;
        cursor: ew-resize;
      }

      .resizer.top,
      .resizer.bottom {
        width: 100%;
        height: 12px;
        cursor: ns-resize;
      }

      .resizer.left {
        border-width: 0 0 0 4px;
      }

      .resizer.right {
        border-width: 0 4px 0 0;
      }

      .resizer.top {
        border-width: 4px 0 0 0;
      }

      .resizer.bottom {
        border-width: 0 0 4px 0;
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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidePanel {
  readonly appendTo = input<string>('body');
  readonly position = input<SidePanelPosition>('left');
  readonly opened = input(false, { transform: booleanAttribute });
  readonly height = input<number>(defaultHeight);
  readonly width = input<number>(defaultWidth);

  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly injector = inject(Injector);

  protected readonly headlessTemplate = contentChild(SidePanelHeadless);

  protected readonly enterAnimation = computed(
    () => `side-panel-enter-${this.position()}`
  );
  protected readonly leaveAnimation = computed(
    () => `side-panel-leave-${this.position()}`
  );

  protected readonly locationClass = computed(() => ({
    left: this.position() === 'left',
    right: this.position() === 'right',
    top: this.position() === 'top',
    bottom: this.position() === 'bottom',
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

  protected readonly resizerStyle = computed(() => ({
    right: this.position() === 'right' ? `${this.currentWidth()}px` : null,
    left: this.position() === 'left' ? `${this.currentWidth()}px` : null,
    top: this.position() === 'top' ? `${this.currentHeight()}px` : null,
    bottom: this.position() === 'bottom' ? `${this.currentHeight()}px` : null,
  }));

  onDragMoved(event: CdkDragMove) {
    if (!this.isBrowser) {
      return;
    }

    const window = this.injector.get(WINDOW);
    if (this.position() === 'right' || this.position() === 'left') {
      const innerWidth = window.innerWidth;
      const width =
        this.position() === 'right'
          ? Math.max(innerWidth - event.pointerPosition.x, defaultWidth)
          : Math.max(event.pointerPosition.x, defaultWidth);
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
