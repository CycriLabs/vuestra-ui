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
  imports: [QuillEditorComponent],
  selector: 'eamx-text-editor',
  template: `<quill-editor
    class="w-100"
    [styles]="{ height: height() }"
    [placeholder]="placeholder()"
  /> `,
  styleUrls: ['./text-editor.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'eamx-text-editor' },
  providers: [
    {
      multi: true,
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TextEditorComponent),
    },
  ],
})
export class TextEditorComponent implements ControlValueAccessor {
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
