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
  'flex items-center gap-2 select-none',
  {
    variants: {
      state: {
        enabled: 'cursor-pointer',
        disabled: 'cursor-not-allowed opacity-50',
        readonly: 'cursor-default',
      },
    },
    defaultVariants: {
      state: 'enabled',
    },
  }
);

export const radioGroupOptionInputVariants = cva(
  'focus-visible:border-ring focus-visible:ring-ring/50 m-0 size-4 shrink-0 appearance-none rounded-full border shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      state: {
        // the dot: a ring in the background color inside the primary fill
        checked:
          'border-(--radio-checked-border) bg-(--radio-checked-background) inset-ring-3 inset-ring-(--radio-checked-foreground)',
        invalid:
          'border-destructive ring-destructive/20 dark:ring-destructive/40 dark:bg-input/30 bg-transparent',
        default: 'dark:bg-input/30 border-(--radio-border) bg-transparent',
      },
    },
    defaultVariants: {
      state: 'default',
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
        (click)="onClick($event)"
      />
      <span class="text-sm leading-none font-medium">
        <ng-content />
      </span>
    </label>
  `,
  encapsulation: ViewEncapsulation.None,
  // carries the component tokens for the input
  host: { class: 'vx-radio' },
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
      state: this.isDisabled()
        ? 'disabled'
        : this.radioGroup?.readonly()
          ? 'readonly'
          : 'enabled',
    })
  );

  protected readonly computedInputClass = computed(() =>
    radioGroupOptionInputVariants({
      state: this.isChecked()
        ? 'checked'
        : this.radioGroup?.errorState()
          ? 'invalid'
          : 'default',
    })
  );

  focus(options?: FocusOptions) {
    this.radioInput().nativeElement.focus(options);
  }

  /** A native radio ignores `readonly`, so cancel the selection instead. */
  protected onClick(event: Event): void {
    if (this.radioGroup?.readonly()) {
      event.preventDefault();
    }
  }

  onOptionChange(): void {
    if (this.radioGroup && !this.isDisabled()) {
      this.radioGroup.selectOption(this.value());
    }
  }
}
