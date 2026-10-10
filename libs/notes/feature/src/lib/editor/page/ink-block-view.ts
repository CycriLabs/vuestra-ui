import {
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { InkStroke } from '@eam-js/components/ink';
import {
  InkSurface,
  InkTool,
  strokeBounds,
  unionBounds,
} from '@eam-js/components/ink';
import { InkBlock } from '../../model/note-body-format';
import { INK_UNITS } from './page-blocks';

/** Space kept below the lowest stroke; writing into it grows the block. */
const GROW_MARGIN = 60;
const GROW_STEP = 160;
const MIN_HEIGHT = 80;

/**
 * Handwriting area within a page. Strokes are stored in a fixed coordinate
 * width and scaled to the page, so writing stays in place on any screen.
 */
@Component({
  selector: 'ink-block-view',
  imports: [InkSurface],
  template: `
    <div
      class="notes-ink-paper relative w-full overflow-hidden rounded-lg"
      [class.notes-ink-active]="drawing()"
      [style.height.px]="block().height * scale()"
    >
      <ink-surface
        [scale]="scale()"
        [strokes]="block().strokes"
        [tool]="tool()"
        (strokesChange)="onStrokes($event)"
      />
    </div>
    <button
      class="notes-ink-resize"
      type="button"
      [attr.aria-label]="resizeLabel()"
      (pointerdown)="startResize($event)"
    ></button>
  `,
  styles: `
    :host {
      display: block;
      position: relative;
    }
    .notes-ink-paper {
      background-image: radial-gradient(
        circle,
        color-mix(in srgb, var(--eamx-on-muted) 22%, transparent) 1px,
        transparent 1.2px
      );
      background-size: 24px 24px;
      outline: 1px dashed transparent;
      transition: outline-color 0.15s;
    }
    :host(:hover) .notes-ink-paper,
    .notes-ink-active {
      outline-color: var(--eamx-border);
    }
    .notes-ink-resize {
      position: absolute;
      left: 50%;
      bottom: -6px;
      width: 48px;
      height: 10px;
      transform: translateX(-50%);
      border-radius: 999px;
      background: var(--eamx-border);
      cursor: ns-resize;
      opacity: 0;
      touch-action: none;
    }
    :host(:hover) .notes-ink-resize {
      opacity: 1;
    }
  `,
})
export class InkBlockView {
  readonly block = input.required<InkBlock>();
  readonly tool = input<InkTool>('select');
  readonly resizeLabel = input('Resize');
  readonly blockChange = output<{ block: InkBlock; group?: string }>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly width = signal(INK_UNITS);
  protected readonly scale = computed(() => this.width() / INK_UNITS);
  protected readonly drawing = computed(() =>
    ['pen', 'highlighter', 'eraser'].includes(this.tool())
  );

  constructor() {
    const observer = new ResizeObserver(([entry]) =>
      this.width.set(entry.contentRect.width || INK_UNITS)
    );
    observer.observe(this.host.nativeElement);
    inject(DestroyRef).onDestroy(() => observer.disconnect());
  }

  protected onStrokes(strokes: InkStroke[]) {
    const block = this.block();
    const bounds = unionBounds(strokes.map(strokeBounds));
    let height = block.height;
    if (bounds && bounds.maxY > height - GROW_MARGIN) {
      height = Math.ceil((bounds.maxY + GROW_STEP) / 40) * 40;
    }
    this.blockChange.emit({ block: { ...block, strokes, height } });
  }

  protected startResize(event: PointerEvent) {
    event.preventDefault();
    const target = event.target as HTMLElement;
    target.setPointerCapture(event.pointerId);
    const startY = event.clientY;
    const startHeight = this.block().height;
    const lowest =
      unionBounds(this.block().strokes.map(strokeBounds))?.maxY ?? 0;
    const move = (e: PointerEvent) => {
      const height = Math.max(
        MIN_HEIGHT,
        lowest,
        Math.round(startHeight + (e.clientY - startY) / this.scale())
      );
      this.blockChange.emit({
        block: { ...this.block(), height },
        group: `resize:${this.block().id}`,
      });
    };
    const up = () => {
      target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerup', up);
    };
    target.addEventListener('pointermove', move);
    target.addEventListener('pointerup', up);
  }
}
