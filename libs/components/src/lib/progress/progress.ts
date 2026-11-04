import {
  booleanAttribute,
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

export const barVariants = cva(
  'flex w-full rounded-(--progress-radius) bg-(--progress-background)',
  {
    variants: {
      size: {
        s: 'h-1',
        m: 'h-2',
        l: 'h-3',
      },
      inverted: {
        true: 'justify-end',
        false: '',
      },
    },
  }
);

export const progressVariants = cva('rounded-(--progress-radius)', {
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
      error: 'bg-destructive',
      warning: 'bg-warning',
      info: 'bg-info',
    },
  },
});

@Component({
  selector: 'vx-progress',
  template: `
    @if (label() || valueLabel()) {
      <div class="mb-1 flex justify-between">
        <span class="text-body text-sm font-medium">{{ label() }}</span>
        <span class="text-body text-sm font-medium">
          {{ displayValueLabel() }}
        </span>
      </div>
    }

    <div [class]="barClasses()">
      <div [class]="progressClasses()" [style.width.%]="percentage()"></div>
    </div>
  `,
  host: { class: 'vx-progress' },
})
export class Progress {
  /**
   * The progress percentage (0-100). Will be transformed to a number and used
   * as the width of the progress bar.
   */
  readonly percentage = input.required({ transform: numberAttribute });
  /**
   * An optional label to display above the progress bar.
   */
  readonly label = input<string>();
  /**
   * An optional label to display the progress value. If not provided, the
   * percentage value will be displayed instead.
   */
  readonly valueLabel = input<string>();
  /**
   * The size of the progress bar.
   */
  readonly size = input<ProgressSize>('m');
  /**
   * The color type of the progress bar.
   */
  readonly type = input<ProgressType>('primary');
  /**
   * Inverts the progress bar, making the filled portion represent the remaining
   * progress.
   */
  readonly inverted = input(false, { transform: booleanAttribute });

  protected readonly barClasses = computed(() =>
    barVariants({ size: this.size(), inverted: this.inverted() })
  );
  protected readonly progressClasses = computed(() =>
    progressVariants({ size: this.size(), type: this.type() })
  );
  protected readonly displayValueLabel = computed(() =>
    this.valueLabel() ? this.valueLabel() : `${this.percentage()}%`
  );
}
