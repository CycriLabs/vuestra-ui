import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { Icon } from '@vuestra/components/icon';
import { CanvasItem } from './canvas-types';
import { cardBackground, cardBorder } from './canvas-colors';

export interface CanvasTextEdit {
  text: string;
  /** Rendered height in world units. */
  height: number;
}

/**
 * A single item on the canvas, positioned in world units inside the
 * transformed item layer. Pointer interaction is handled by the canvas via
 * the `data-item-id` attribute.
 */
@Component({
  selector: 'vp-canvas-item-view',
  imports: [TranslocoDirective, Icon],
  template: `
    <ng-container *transloco="let t; prefix: 'canvas'">
      @switch (item().type) {
        @case ('text') {
          @if (editing()) {
            <textarea
              #editor
              class="block w-full resize-none overflow-hidden bg-transparent outline-none"
              rows="1"
              [placeholder]="t('text-placeholder')"
              [style.font-size.px]="fontSize()"
              [value]="text()"
              (blur)="editEnd.emit()"
              (input)="onInput()"
              (keydown.escape)="editEnd.emit()"
            ></textarea>
          } @else {
            <div
              class="min-h-[1.4em] break-words whitespace-pre-wrap"
              [class.text-muted-foreground]="!text()"
              [style.font-size.px]="fontSize()"
            >
              {{ text() || t('text-placeholder') }}
            </div>
          }
        }
        @case ('image') {
          @if (imageSrc(); as src) {
            <img
              alt=""
              class="pointer-events-none h-full w-full rounded object-contain"
              draggable="false"
              [src]="src"
            />
          } @else {
            <div
              class="bg-muted text-muted-foreground flex h-full w-full items-center justify-center rounded"
            >
              <vx-icon>image</vx-icon>
            </div>
          }
        }
        @case ('link') {
          <div
            class="bg-card text-card-foreground flex h-full w-full items-center gap-2 rounded-lg border px-3 shadow-sm"
          >
            <vx-icon class="text-primary shrink-0" size="s">{{
              linkIcon()
            }}</vx-icon>
            <span class="truncate font-medium">{{
              title() || t('untitled-link')
            }}</span>
            <vx-icon class="text-muted-foreground ml-auto shrink-0" size="xs">
              open_in_new
            </vx-icon>
          </div>
        }
      }

      @if (selected() && resizable()) {
        <span
          class="bg-background border-primary absolute -right-1.5 -bottom-1.5 size-3 cursor-nwse-resize rounded-sm border-2"
          data-resize
          [attr.aria-label]="t('resize')"
        ></span>
      }
    </ng-container>
  `,
  host: {
    class: 'absolute block rounded-lg',
    '[attr.data-item-id]': 'item().id',
    '[class.outline-2]': 'selected()',
    '[class.outline-primary]': 'selected()',
    '[class.outline-offset-2]': 'selected()',
    '[class.p-2]': 'padded()',
    '[class.p-0.5]': 'item().type === "text" && !padded()',
    '[class.border]': 'padded()',
    '[class.cursor-move]': 'selected() && !editing()',
    '[style.left.px]': 'item().x',
    '[style.top.px]': 'item().y',
    '[style.width.px]': 'item().w',
    '[style.height.px]': 'item().type === "text" ? null : item().h',
    '[style.min-height.px]': 'item().type === "text" ? item().h : null',
    '[style.background]': 'background()',
    '[style.border-color]': 'border()',
  },
})
export class VpCanvasItemView {
  readonly item = input.required<CanvasItem>();
  readonly selected = input(false);
  readonly editing = input(false);
  readonly imageSrc = input<string | undefined>();
  readonly title = input('');
  readonly linkIcon = input('link');

  readonly textChange = output<CanvasTextEdit>();
  readonly editEnd = output<void>();

  private readonly host = viewChild<ElementRef<HTMLTextAreaElement>>('editor');

  protected readonly text = computed(() => {
    const item = this.item();
    return item.type === 'text' ? item.text : '';
  });
  protected readonly fontSize = computed(() => {
    const item = this.item();
    return item.type === 'text' ? item.fontSize : 14;
  });
  protected readonly padded = computed(() => {
    const item = this.item();
    return item.type === 'text' && item.color !== 'none';
  });
  protected readonly background = computed(() => {
    const item = this.item();
    return item.type === 'text' ? cardBackground(item.color) : null;
  });
  protected readonly border = computed(() => {
    const item = this.item();
    return item.type === 'text' ? cardBorder(item.color) : null;
  });
  protected readonly resizable = computed(() => !this.editing());

  constructor() {
    // focus the editor when editing starts and size it to its content
    afterRenderEffect(() => {
      const editor = this.host()?.nativeElement;
      if (editor && this.editing() && document.activeElement !== editor) {
        editor.focus({ preventScroll: true });
        editor.setSelectionRange(editor.value.length, editor.value.length);
        autoSize(editor);
      }
    });
  }

  protected onInput() {
    const editor = this.host()?.nativeElement;
    if (!editor) {
      return;
    }
    autoSize(editor);
    const padding = this.padded() ? 16 : 4;
    this.textChange.emit({
      text: editor.value,
      height: Math.max(24, editor.scrollHeight + padding),
    });
  }
}

function autoSize(editor: HTMLTextAreaElement) {
  editor.style.height = 'auto';
  editor.style.height = `${editor.scrollHeight}px`;
}
