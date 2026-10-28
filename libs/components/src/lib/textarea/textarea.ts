import { computed, Directive } from '@angular/core';
import { cva } from '../core';
import { FormFieldControl } from '../form-field/form-field-control';

export const textareaVariants = cva(
  'vx-input aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 placeholder:text-muted-foreground flex field-sizing-content min-h-16 w-full rounded-(--input-radius) border border-(--input-border) bg-(--input-background) px-3 py-2 text-base shadow-(--input-shadow) transition-[color,box-shadow] outline-none focus-visible:border-(--input-focus-border) focus-visible:ring-[3px] focus-visible:ring-(--input-focus-ring) disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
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
