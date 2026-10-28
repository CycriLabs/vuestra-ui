import { computed, Directive, input } from '@angular/core';
import { CONTROL_HEIGHTS, cva, VariantProps } from '../core';
import { FormFieldControl } from '../form-field/form-field-control';

export const inputVariants = cva(
  'vx-input placeholder:text-muted-foreground aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 flex w-full min-w-0 rounded-(--input-radius) border border-(--input-border) bg-(--input-background) py-1 text-base shadow-(--input-shadow) transition-[color,box-shadow] outline-none focus-visible:border-(--input-focus-border) focus-visible:ring-[3px] focus-visible:ring-(--input-focus-ring) disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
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
