import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  input,
  model,
} from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { cva } from '../core';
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
  selector: 'eamx-radio-group',
  template: `
    <div
      role="radiogroup"
      [attr.aria-describedby]="ariaDescribedby()"
      [attr.aria-labelledby]="ariaLabelledby()"
      [class]="computedClass()"
    >
      <ng-content />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadioGroup<T> implements FormValueControl<T | null> {
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  readonly ariaLabelledby = input<string>();
  readonly ariaDescribedby = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly value = model<T | null>(null);

  protected readonly computedClass = computed(() =>
    radioGroupVariants({ orientation: this.orientation() })
  );

  readonly options = contentChildren(RadioButton);

  selectOption(value: T | null): void {
    if (this.disabled()) {
      return;
    }

    this.value.set(value);
  }
}
