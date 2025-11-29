import {
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  input,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { QuillEditorComponent } from 'ngx-quill';

@Component({
  selector: 'eamx-text-editor',
  imports: [QuillEditorComponent],
  template: `<quill-editor
    class="w-full"
    [placeholder]="placeholder()"
    [styles]="{ height: height() }"
  /> `,
  styleUrls: ['./text-editor.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      multi: true,
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TextEditor),
    },
  ],
  host: { class: 'eamx-text-editor' },
})
export class TextEditor implements ControlValueAccessor {
  private readonly quillEditor = viewChild.required(QuillEditorComponent);

  readonly height = input<string>('200px');
  readonly placeholder = input<string>('');

  writeValue(obj: any): void {
    this.quillEditor().writeValue(obj);
  }

  setDisabledState(isDisabled: boolean): void {
    this.quillEditor().setDisabledState(isDisabled);
  }

  registerOnChange(fn: (modelValue: any) => void): void {
    this.quillEditor().registerOnChange(fn);
  }

  registerOnTouched(fn: () => void): void {
    this.quillEditor().registerOnTouched(fn);
  }
}
