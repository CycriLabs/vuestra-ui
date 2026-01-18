import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
} from '@angular/core';
import { ClickOutside } from '@eam-js/components/click-outside';
import { Input } from '../input';

@Component({
  selector: 'eamx-interactive-input',
  imports: [ClickOutside, Input],
  template: `
    @if (selectMode()) {
      <input
        eamxInput
        [type]="type()"
        [value]="value()"
        (keyup.enter)="onSubmit($event)"
        (keyup.escape)="resetSelectMode()"
        (clickOutside)="resetSelectMode()"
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
        {{ value() ?? '-' }}
      </span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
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
