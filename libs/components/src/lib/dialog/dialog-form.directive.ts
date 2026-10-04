import { Directive } from '@angular/core';

@Directive({
  selector: 'form[eamxDialogForm]',
  host: { '(keydown.enter)': '$event.stopPropagation()' },
})
export class DialogFormDirective {}
