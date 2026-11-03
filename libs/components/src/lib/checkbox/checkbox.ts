import {
  booleanAttribute,
  Component,
  computed,
  effect,
  ElementRef,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { FormCheckboxControl } from '@angular/forms/signals';
import { cva, VariantProps } from '../core';
import { FormFieldControl } from '../form-field/form-field-control';

export const checkboxVariants = cva(
  'peer focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 dark:bg-input/30 m-0 size-4 shrink-0 cursor-pointer appearance-none rounded-(--checkbox-radius) border border-(--checkbox-border) bg-transparent shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 aria-readonly:cursor-default',
  {
    variants: {
      variant: {
        default:
          'checked:border-(--checkbox-checked-border) checked:bg-(--checkbox-checked-background) indeterminate:border-(--checkbox-checked-border) indeterminate:bg-(--checkbox-checked-background)',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export type CheckboxVariants = VariantProps<typeof checkboxVariants>;

@Component({
  selector: 'vx-checkbox',
  template: `
    <input
      #checkboxInput
      type="checkbox"
      [attr.aria-checked]="ariaChecked()"
      [attr.aria-describedby]="ariaDescribedby()"
      [attr.aria-invalid]="errorState() || null"
      [attr.aria-label]="ariaLabel()"
      [attr.aria-labelledby]="ariaLabelledby()"
      [attr.aria-readonly]="readonly() || null"
      [attr.id]="id()"
      [checked]="checked()"
      [class]="computedClass()"
      [disabled]="disabled()"
      [indeterminate]="indeterminate()"
      [required]="required()"
      (blur)="touch.emit()"
      (change)="onCheckboxChange($event)"
      (click)="onClick($event)"
    />
    @if (indeterminate()) {
      <svg aria-hidden="true" viewBox="0 0 16 16" [class]="indicatorClass">
        <path d="M4 8h8" />
      </svg>
    } @else if (checked()) {
      <svg aria-hidden="true" viewBox="0 0 16 16" [class]="indicatorClass">
        <path d="m3.5 8.5 3 3 6-6" />
      </svg>
    }
  `,
  providers: [{ provide: FormFieldControl, useExisting: Checkbox }],
  host: {
    // carries the component tokens for the input and the indicator
    class: 'vx-checkbox relative inline-flex shrink-0 align-middle',
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
    '[attr.data-disabled]': 'disabled() ? "" : null',
  },
})
export class Checkbox extends FormFieldControl implements FormCheckboxControl {
  readonly variant = input<CheckboxVariants['variant']>('default');
  readonly indeterminate = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Focusable, but can't be changed; set by `[formField]`. */
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly id = input<string>();
  readonly ariaLabel = input<string>();
  readonly ariaLabelledby = input<string>();
  readonly ariaDescribedby = input<string>();

  readonly checked = model<boolean>(false);

  /** Emits when the checkbox loses focus; marks the bound field as touched. */
  readonly touch = output<void>();

  private readonly checkboxInputRef =
    viewChild.required<ElementRef<HTMLInputElement>>('checkboxInput');

  protected readonly indicatorClass =
    'pointer-events-none absolute inset-0 size-4 fill-none stroke-(--checkbox-checked-foreground) stroke-2 [stroke-linecap:round] [stroke-linejoin:round] peer-disabled:opacity-50';

  protected readonly computedClass = computed(() =>
    checkboxVariants({ variant: this.variant() })
  );

  protected readonly ariaChecked = computed(() => {
    if (this.indeterminate()) {
      return 'mixed';
    }
    return this.checked() ? 'true' : 'false';
  });

  constructor() {
    super();
    effect(() => {
      const inputElement = this.checkboxInputRef()?.nativeElement;
      if (inputElement) {
        inputElement.indeterminate = this.indeterminate();
      }
    });
  }

  /** Focuses the checkbox, e.g. for `focusFirstInvalidField`. */
  focus(options?: FocusOptions) {
    this.checkboxInputRef().nativeElement.focus(options);
  }

  /** A native checkbox ignores `readonly`, so cancel the toggle instead. */
  protected onClick(event: Event): void {
    if (this.readonly()) {
      event.preventDefault();
    }
  }

  onCheckboxChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const value = target.checked;
    this.checked.set(value);
  }
}
