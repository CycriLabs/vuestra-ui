import {
  afterRenderEffect,
  Component,
  ElementRef,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { TranslocoDecimalPipe } from '@vuestra/core/l10n';
import { ClickOutside } from '../click-outside';
import { Input } from '../input';

let nextId = 0;

/**
 * A value shown as text that turns into an input to edit it in place, e.g. in
 * attribute lists. Enter saves, Escape cancels; both return the focus to the
 * value. A click outside cancels as well.
 *
 * @example
 * ```html
 * <vx-interactive-input ariaLabel="Name" [(value)]="name" />
 * <vx-interactive-input type="number" [format]="formatMinutes" [value]="60" />
 * ```
 */
@Component({
  selector: 'vx-interactive-input',
  imports: [ClickOutside, Input, TranslocoDecimalPipe],
  template: `
    @if (ariaLabel()) {
      <span hidden [id]="labelId">{{ ariaLabel() }}</span>
    }
    @if (selectMode()) {
      <input
        #editor
        vxInput
        [attr.aria-label]="ariaLabel()"
        [type]="type()"
        [value]="value() ?? ''"
        (clickOutside)="resetSelectMode()"
        (keydown.enter)="onSubmit($event)"
        (keydown.escape)="resetSelectMode(true)"
      />
    } @else {
      <span
        #display
        class="block w-full cursor-pointer"
        role="button"
        tabindex="0"
        [attr.aria-labelledby]="ariaLabel() ? labelId + ' ' + displayId : null"
        [id]="displayId"
        (click)="triggerSelectMode()"
        (keydown.enter)="triggerSelectMode($event)"
        (keydown.space)="triggerSelectMode($event)"
      >
        @let currentValue = value();
        @if (currentValue === undefined || currentValue === null) {
          -
        } @else if (format(); as format) {
          {{ format(currentValue) }}
        } @else if (type() === 'number') {
          {{ currentValue | translocoDecimal }}
        } @else {
          {{ currentValue }}
        }
      </span>
    }
  `,
})
export class InteractiveInput {
  private readonly editor = viewChild<ElementRef<HTMLInputElement>>('editor');
  private readonly display = viewChild<ElementRef<HTMLElement>>('display');

  readonly type = input<'text' | 'number' | 'password'>('text');
  readonly value = input<string | number | undefined>();
  /**
   * The accessible name of the input. The value's button is named after it
   * and the value, e.g. "Name Website relaunch".
   */
  readonly ariaLabel = input<string>();
  /** Formats the shown value, e.g. minutes as "2h 3m"; edited is the raw value. */
  readonly format = input<(value: string | number) => string>();

  readonly valueChange = output<string | number>();

  protected readonly labelId = `vx-interactive-input-label-${nextId}`;
  protected readonly displayId = `vx-interactive-input-${nextId++}`;
  protected readonly selectMode = signal(false);
  private refocusDisplay = false;

  constructor() {
    afterRenderEffect(() => {
      if (this.selectMode()) {
        untracked(() => this.editor()?.nativeElement.focus());
      } else if (this.refocusDisplay) {
        this.refocusDisplay = false;
        untracked(() => this.display()?.nativeElement.focus());
      }
    });
  }

  onSubmit(event: Event) {
    const input = event.target as HTMLInputElement;
    const value = this.type() === 'number' ? Number(input.value) : input.value;

    if (value !== this.value()) {
      this.valueChange.emit(value);
    }
    this.resetSelectMode(true);
  }

  triggerSelectMode(event?: Event) {
    // keeps Space from scrolling the page
    event?.preventDefault();
    this.selectMode.set(true);
  }

  /** Closes the input; `refocus` returns the focus to the value. */
  resetSelectMode(refocus = false) {
    if (!this.selectMode()) {
      return;
    }
    this.refocusDisplay = refocus;
    this.selectMode.set(false);
  }
}
