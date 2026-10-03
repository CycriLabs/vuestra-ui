import { Component, input, output, signal } from '@angular/core';
import { TranslocoDecimalPipe } from '@eam-js/core/l10n';
import { ClickOutside } from '../click-outside';
import { Input } from '../input';

@Component({
  selector: 'eamx-interactive-input',
  imports: [ClickOutside, Input, TranslocoDecimalPipe],
  template: `
    @if (selectMode()) {
      <input
        eamxInput
        [type]="type()"
        [value]="value()"
        (clickOutside)="resetSelectMode()"
        (keyup.enter)="onSubmit($event)"
        (keyup.escape)="resetSelectMode()"
      />
    } @else {
      <span
        class="block w-full cursor-pointer"
        role="button"
        tabindex="0"
        (click)="triggerSelectMode()"
        (keydown.enter)="triggerSelectMode()"
        (keydown.space)="triggerSelectMode()"
      >
        @let currentValue = value();
        @if (currentValue === undefined || currentValue === null) {
          -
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
  readonly type = input<'text' | 'number' | 'password'>('text');
  readonly value = input<string | number | undefined>();

  readonly valueChange = output<string | number>();

  protected readonly selectMode = signal(false);

  onSubmit(event: Event) {
    const input = event.target as HTMLInputElement;
    const value = this.type() === 'number' ? Number(input.value) : input.value;

    if (value !== this.value()) {
      this.valueChange.emit(value);
    }
    this.resetSelectMode();
  }

  triggerSelectMode() {
    this.selectMode.set(true);
  }

  resetSelectMode() {
    this.selectMode.set(false);
  }
}
