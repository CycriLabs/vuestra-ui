import { Directive } from '@angular/core';

@Directive({
  selector: 'form[vxDialogForm]',
  host: { '(keydown.enter)': '$event.stopPropagation()' },
})
export class DialogFormDirective {}
