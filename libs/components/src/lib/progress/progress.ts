import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
} from '@angular/core';
import { cva } from '../core';

export type ProgressSize = 's' | 'm' | 'l';
export type ProgressType =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'error'
  | 'warning'
  | 'info';

export const barVariants = cva('rounded-full', {
  variants: {
    size: {
      s: 'h-1',
      m: 'h-2',
      l: 'h-3',
    },
    type: {
      primary: 'bg-primary',
      secondary: 'bg-secondary',
      success: 'bg-success',
      error: 'bg-error',
      warning: 'bg-warning',
      info: 'bg-info',
    },
  },
});

@Component({
  selector: 'eamx-progress',
  template: `
    @if (label() || valueLabel()) {
      <div class="mb-1 flex justify-between">
        <span class="text-body text-sm font-medium">{{ label() }}</span>
        <span class="text-body text-sm font-medium">
          {{ displayValueLabel() }}
        </span>
      </div>
    }

    <div class="bg-muted! w-full" [class]="barClasses()">
      <div [class]="barClasses()" [style.width.%]="percentage()"></div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Progress {
  readonly percentage = input.required({ transform: numberAttribute });
  readonly label = input<string>();
  readonly valueLabel = input<string>();
  readonly size = input<ProgressSize>('m');
  readonly type = input<ProgressType>('primary');

  protected readonly barClasses = computed(() =>
    barVariants({ size: this.size(), type: this.type() })
  );
  protected readonly displayValueLabel = computed(() =>
    this.valueLabel() ? this.valueLabel() : `${this.percentage()}%`
  );
}
