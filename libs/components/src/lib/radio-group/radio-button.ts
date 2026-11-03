import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { cva } from '../core';
import { RadioGroup } from './radio-group';

export const radioGroupOptionVariants = cva(
  'flex cursor-pointer items-center gap-2 select-none',
  {
    variants: {
      disabled: {
        true: 'cursor-not-allowed opacity-50',
        false: '',
      },
    },
    defaultVariants: {
      disabled: false,
    },
  }
);

export const radioGroupOptionInputVariants = cva(
  'border-primary text-primary ring-offset-background focus-visible:ring-ring size-4 shrink-0 rounded-full border transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      checked: {
        true: 'border-primary',
        false: 'border-input',
      },
      // a ring, as the native radio ignores its border color
      invalid: {
        true: 'ring-destructive ring-2',
        false: '',
      },
    },
    defaultVariants: {
      checked: false,
      invalid: false,
    },
  }
);

@Component({
  selector: 'vx-radio-button',
  template: `
    <label [class]="computedClass()">
      <input
        #radioInput
        type="radio"
        [checked]="isChecked()"
        [class]="computedInputClass()"
        [disabled]="isDisabled()"
        [value]="value()"
        (change)="onOptionChange()"
      />
      <span class="text-sm leading-none font-medium">
        <ng-content />
      </span>
    </label>
  `,
  encapsulation: ViewEncapsulation.None,
})
export class RadioButton {
  readonly value = input.required<string>();
  readonly disabled = signal(false);
  readonly checked = signal(false);

  private readonly radioGroup = inject(RadioGroup, { optional: true });
  private readonly radioInput =
    viewChild.required<ElementRef<HTMLInputElement>>('radioInput');

  readonly isChecked = computed(() =>
    this.radioGroup ? this.radioGroup.value() === this.value() : this.checked()
  );
  readonly isDisabled = computed(() =>
    this.radioGroup
      ? this.radioGroup.disabled() || this.disabled()
      : this.disabled()
  );

  protected readonly computedClass = computed(() =>
    radioGroupOptionVariants({
      disabled: this.isDisabled(),
    })
  );

  protected readonly computedInputClass = computed(() =>
    radioGroupOptionInputVariants({
      checked: this.isChecked(),
      invalid: !!this.radioGroup?.errorState(),
    })
  );

  focus(options?: FocusOptions) {
    this.radioInput().nativeElement.focus(options);
  }

  onOptionChange(): void {
    if (this.radioGroup && !this.isDisabled()) {
      this.radioGroup.selectOption(this.value());
    }
  }
}
