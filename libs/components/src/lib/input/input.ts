import { computed, Directive } from '@angular/core';
import { cva } from '../core';
import { FormFieldControl } from '../form-field/form-field-control';

export const inputVariants = cva(
  'border-input flex h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:border-ring focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm placeholder:text-muted-foreground'
);

@Directive({
  selector: '[eamxInput], [eamx-input]',
  providers: [{ provide: FormFieldControl, useExisting: Input }],
  host: {
    'data-slot': 'input',
    '[class]': 'computedClass()',
  },
})
export class Input extends FormFieldControl {
  protected readonly computedClass = computed(() => inputVariants());
}
