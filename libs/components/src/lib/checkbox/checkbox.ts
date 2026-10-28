import {
  booleanAttribute,
  Component,
  computed,
  effect,
  ElementRef,
  input,
  model,
  viewChild,
} from '@angular/core';
import { FormCheckboxControl } from '@angular/forms/signals';
import { cva, VariantProps } from '../core';

export const checkboxVariants = cva(
  'vx-checkbox peer focus-visible:border-ring focus-visible:ring-ring/50 size-4 shrink-0 cursor-pointer rounded-(--checkbox-radius) border border-(--checkbox-border) shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50',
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
      [attr.aria-label]="ariaLabel()"
      [attr.aria-labelledby]="ariaLabelledby()"
      [attr.id]="id()"
      [checked]="checked()"
      [class]="computedClass()"
      [disabled]="disabled()"
      [indeterminate]="indeterminate()"
      [required]="required()"
      (change)="onCheckboxChange($event)"
    />
  `,
  styles: [
    `
      input[type='checkbox']:indeterminate {
        background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='white' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M4 8h8'/%3e%3c/svg%3e");
        background-size: 100% 100%;
        background-position: center;
        background-repeat: no-repeat;
      }

      input[type='checkbox']:checked {
        background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='white' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m2.5 8.5 3 3 8-8'/%3e%3c/svg%3e");
        background-size: 100% 100%;
        background-position: center;
        background-repeat: no-repeat;
      }
    `,
  ],
  host: {
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
    '[attr.data-disabled]': 'disabled() ? "" : null',
  },
})
export class Checkbox implements FormCheckboxControl {
  readonly variant = input<CheckboxVariants['variant']>('default');
  readonly indeterminate = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly id = input<string>();
  readonly ariaLabel = input<string>();
  readonly ariaLabelledby = input<string>();
  readonly ariaDescribedby = input<string>();

  readonly checked = model<boolean>(false);

  private readonly checkboxInputRef =
    viewChild.required<ElementRef<HTMLInputElement>>('checkboxInput');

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
    effect(() => {
      const inputElement = this.checkboxInputRef()?.nativeElement;
      if (inputElement) {
        inputElement.indeterminate = this.indeterminate();
      }
    });
  }

  onCheckboxChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const value = target.checked;
    this.checked.set(value);
  }
}
