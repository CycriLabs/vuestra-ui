import {
  booleanAttribute,
  Component,
  computed,
  contentChildren,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { cva } from '../core';
import { FormFieldControl } from '../form-field/form-field-control';
import { RadioButton } from './radio-button';

export const radioGroupVariants = cva('flex flex-col gap-3', {
  variants: {
    orientation: {
      vertical: 'flex-col',
      horizontal: 'flex-row',
    },
  },
  defaultVariants: {
    orientation: 'vertical',
  },
});

@Component({
  selector: 'vx-radio-group',
  template: `
    <div
      role="radiogroup"
      [attr.aria-describedby]="ariaDescribedby()"
      [attr.aria-invalid]="errorState() || null"
      [attr.aria-labelledby]="ariaLabelledby()"
      [attr.aria-readonly]="readonly() || null"
      [attr.aria-required]="required() || null"
      [class]="computedClass()"
    >
      <ng-content />
    </div>
  `,
  providers: [{ provide: FormFieldControl, useExisting: RadioGroup }],
  host: {
    class: 'block',
    '(focusout)': 'onFocusout($event)',
  },
})
export class RadioGroup<T>
  extends FormFieldControl
  implements FormValueControl<T | null>
{
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;

  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  readonly ariaLabelledby = input<string>();
  readonly ariaDescribedby = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Focusable, but the selection can't be changed; set by `[formField]`. */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Announces the group as required; set by `[formField]`. */
  readonly required = input(false, { transform: booleanAttribute });

  readonly value = model<T | null>(null);

  /** Emits when focus leaves the group; marks the bound field as touched. */
  readonly touch = output<void>();

  protected readonly computedClass = computed(() =>
    radioGroupVariants({ orientation: this.orientation() })
  );

  // forwardRef: radio-button.ts imports this file, too
  readonly options = contentChildren(
    forwardRef(() => RadioButton),
    { descendants: true }
  );

  selectOption(value: T | null): void {
    if (this.disabled() || this.readonly()) {
      return;
    }

    this.value.set(value);
  }

  /**
   * Focuses the checked option, or the first enabled one, e.g. for
   * `focusFirstInvalidField`.
   */
  focus(options?: FocusOptions) {
    const enabled = this.options().filter(option => !option.isDisabled());
    (enabled.find(option => option.isChecked()) ?? enabled[0])?.focus(options);
  }

  protected onFocusout(event: FocusEvent) {
    if (!this.element.contains(event.relatedTarget as Node | null)) {
      this.touch.emit();
    }
  }
}
