import { computed, Directive } from '@angular/core';
import { cva } from '../core';
import { FormFieldControl } from '../form-field/form-field-control';

export const inputVariants = cva(
  'border-input focus-visible:border-ring focus-visible:ring-ring/50 placeholder:text-muted-foreground aria-invalid:border-error aria-invalid:ring-error/20 flex h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
);

@Directive({
  selector: '[eamxInput], [eamx-input]',
  providers: [{ provide: FormFieldControl, useExisting: Input }],
  host: {
    '[class]': 'computedClass()',
    '[attr.aria-invalid]': 'errorState() || null',
  },
})
export class Input extends FormFieldControl {
  protected readonly computedClass = computed(() => inputVariants());
}
