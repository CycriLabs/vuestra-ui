import { computed, Directive } from '@angular/core';
import { cva } from '../core';
import { FormFieldControl } from '../form-field/form-field-control';

export const textareaVariants = cva(
  'border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 placeholder:text-muted-foreground bg-background dark:bg-input/30 flex field-sizing-content min-h-16 w-full rounded-md border px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
);

@Directive({
  selector: '[vxTextarea], [vx-textarea]',
  providers: [{ provide: FormFieldControl, useExisting: Textarea }],
  host: {
    '[class]': 'computedClass()',
    '[attr.aria-invalid]': 'errorState() || null',
  },
})
export class Textarea extends FormFieldControl {
  protected readonly computedClass = computed(() => textareaVariants());
}
