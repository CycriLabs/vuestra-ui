import {
  afterNextRender,
  afterRenderEffect,
  Component,
  DestroyRef,
  computed,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Icon } from '@vuestra/components/icon';
import { PdfTextNote } from './pdf-types';

/**
 * A sticky note placed on a PDF page. Positions are in PDF points and scaled
 * to screen by `scale`.
 */
@Component({
  selector: 'vp-pdf-text-note',
  imports: [Icon],
  template: `
    <div
      class="flex h-4 cursor-grab items-center justify-between rounded-t-sm bg-black/10 px-0.5 active:cursor-grabbing"
      (pointercancel)="endDrag($event)"
      (pointerdown)="startDrag($event)"
      (pointermove)="drag($event)"
      (pointerup)="endDrag($event)"
    >
      <vx-icon class="opacity-50" size="xs">drag_indicator</vx-icon>
      <button
        class="flex items-center opacity-50 hover:opacity-100"
        type="button"
        [attr.aria-label]="deleteLabel()"
        (click)="remove.emit()"
        (pointerdown)="$event.stopPropagation()"
      >
        <vx-icon size="xs">close</vx-icon>
      </button>
    </div>
    <textarea
      #area
      class="block w-full resize-none bg-transparent px-1.5 pb-1.5 leading-snug text-neutral-900 outline-none"
      rows="1"
      [attr.aria-label]="label()"
      [style.font-size.px]="note().fontSize * scale()"
      [value]="note().text"
      (blur)="commit()"
      (input)="onInput()"
      (keydown.escape)="area.blur()"
    ></textarea>
  `,
  host: {
    class:
      'absolute block rounded-sm text-neutral-900 shadow-md ring-1 ring-black/10 focus-within:ring-2 focus-within:ring-amber-500',
    '[style.left.px]': 'left()',
    '[style.top.px]': 'top()',
    '[style.width.px]': 'note().w * scale()',
    '[style.background]': 'note().color',
    '(pointerdown)': '$event.stopPropagation()',
    '(click)': '$event.stopPropagation()',
  },
})
export class VpPdfTextNote {
  readonly note = input.required<PdfTextNote>();
  readonly scale = input.required<number>();
  readonly autofocus = input(false);
  readonly label = input('');
  readonly deleteLabel = input('');

  readonly changed = output<PdfTextNote>();
  readonly remove = output<void>();

  private readonly area =
    viewChild.required<ElementRef<HTMLTextAreaElement>>('area');
  private readonly dragOffset = signal<{ dx: number; dy: number } | null>(null);
  private dragStart: { x: number; y: number; id: number } | null = null;
  private commitTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly left = computed(
    () => (this.note().x + (this.dragOffset()?.dx ?? 0)) * this.scale()
  );
  protected readonly top = computed(
    () => (this.note().y + (this.dragOffset()?.dy ?? 0)) * this.scale()
  );

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef);
    afterRenderEffect(() => {
      this.scale();
      this.note();
      this.resize();
    });
    afterNextRender(() => {
      if (this.autofocus()) {
        this.area().nativeElement.focus();
        host.nativeElement.scrollIntoView({ block: 'nearest' });
      }
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.commitTimer));
  }

  protected onInput() {
    this.resize();
    clearTimeout(this.commitTimer);
    this.commitTimer = setTimeout(() => this.commit(), 800);
  }

  protected commit() {
    clearTimeout(this.commitTimer);
    const text = this.area().nativeElement.value;
    if (text !== this.note().text) {
      this.changed.emit({ ...this.note(), text });
    }
  }

  protected startDrag(event: PointerEvent) {
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.dragStart = {
      x: event.clientX,
      y: event.clientY,
      id: event.pointerId,
    };
    this.dragOffset.set({ dx: 0, dy: 0 });
    event.preventDefault();
  }

  protected drag(event: PointerEvent) {
    if (this.dragStart?.id !== event.pointerId) {
      return;
    }
    this.dragOffset.set({
      dx: (event.clientX - this.dragStart.x) / this.scale(),
      dy: (event.clientY - this.dragStart.y) / this.scale(),
    });
  }

  protected endDrag(event: PointerEvent) {
    if (this.dragStart?.id !== event.pointerId) {
      return;
    }
    const offset = this.dragOffset();
    this.dragStart = null;
    this.dragOffset.set(null);
    if (offset && (Math.abs(offset.dx) > 0.5 || Math.abs(offset.dy) > 0.5)) {
      const note = this.note();
      this.changed.emit({
        ...note,
        text: this.area().nativeElement.value,
        x: Math.round((note.x + offset.dx) * 10) / 10,
        y: Math.round((note.y + offset.dy) * 10) / 10,
      });
    }
  }

  private resize() {
    const area = this.area().nativeElement;
    area.style.height = 'auto';
    area.style.height = `${area.scrollHeight}px`;
  }
}
