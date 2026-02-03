import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
  ViewEncapsulation,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import { QuillEditorComponent } from 'ngx-quill';

@Component({
  selector: 'eamx-text-editor',
  imports: [FormsModule, QuillEditorComponent],
  template: `
    <quill-editor
      class="w-full"
      [placeholder]="placeholder()"
      [styles]="{ height: height() }"
      [(ngModel)]="value"
    />
  `,
  styleUrls: ['./text-editor.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'eamx-text-editor' },
})
export class TextEditor implements FormValueControl<string> {
  readonly height = input<string>('200px');
  readonly placeholder = input<string>('');

  readonly value = model<string>('');
}
