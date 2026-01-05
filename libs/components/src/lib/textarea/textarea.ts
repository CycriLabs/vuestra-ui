import { computed, Directive } from '@angular/core';
import { cva } from '../core';
import { FormFieldControl } from '../form-field/form-field-control';

export const textareaVariants = cva(
  'border-input flex field-sizing-content min-h-16 w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm placeholder:text-muted-foreground'
);

@Directive({
  selector: '[eamxTextarea], [eamx-textarea]',
  providers: [{ provide: FormFieldControl, useExisting: Textarea }],
  host: {
    '[class]': 'computedClass()',
  },
})
export class Textarea extends FormFieldControl {
  protected readonly computedClass = computed(() => textareaVariants());
}
