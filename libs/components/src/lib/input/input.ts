import { computed, Directive, input } from '@angular/core';
import { CONTROL_HEIGHTS, cva, VariantProps } from '../core';
import { FormFieldControl } from '../form-field/form-field-control';

export const inputVariants = cva(
  'border-input focus-visible:border-ring focus-visible:ring-ring/50 placeholder:text-muted-foreground aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 bg-background dark:bg-input/30 flex w-full min-w-0 rounded-md border py-1 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
  {
    variants: {
      size: {
        sm: `${CONTROL_HEIGHTS.sm} px-2.5`,
        default: `${CONTROL_HEIGHTS.default} px-3`,
        lg: `${CONTROL_HEIGHTS.lg} px-4`,
      },
    },
    defaultVariants: {
      size: 'default',
    },
  }
);

export type InputVariants = VariantProps<typeof inputVariants>;

@Directive({
  selector: '[vxInput], [vx-input]',
  providers: [{ provide: FormFieldControl, useExisting: Input }],
  host: {
    '[class]': 'computedClass()',
    '[attr.aria-invalid]': 'errorState() || null',
  },
})
export class Input extends FormFieldControl {
  readonly size = input<InputVariants['size']>('default');

  protected readonly computedClass = computed(() =>
    inputVariants({ size: this.size() })
  );
}
