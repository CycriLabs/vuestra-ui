import {
  Component,
  input,
  model,
  output,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import { QuillEditorComponent } from 'ngx-quill';
import { FormFieldControl } from '../form-field/form-field-control';

@Component({
  selector: 'eamx-text-editor',
  imports: [FormsModule, QuillEditorComponent],
  template: `
    <quill-editor
      class="w-full"
      [placeholder]="placeholder()"
      [styles]="{ height: height() }"
      [(ngModel)]="value"
      (onBlur)="touch.emit()"
    />
  `,
  styleUrls: ['./text-editor.scss'],
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: FormFieldControl, useExisting: TextEditor }],
  host: {
    class: 'eamx-text-editor',
    '[class.eamx-text-editor-invalid]': 'errorState()',
  },
})
export class TextEditor
  extends FormFieldControl
  implements FormValueControl<string>
{
  private readonly editor = viewChild.required(QuillEditorComponent);

  readonly height = input<string>('200px');
  readonly placeholder = input<string>('');

  readonly value = model<string>('');
  readonly touch = output<void>();

  focus() {
    this.editor().quillEditor?.focus();
  }
}
