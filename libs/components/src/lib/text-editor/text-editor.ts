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
import { QuillEditorComponent, QuillModules } from 'ngx-quill';
import type Quill from 'quill';
import { FormFieldControl } from '../form-field/form-field-control';

/**
 * - `semantic`: Quill's `getSemanticHTML()`, e.g. for display outside Quill.
 *   Spaces become `&nbsp;`.
 * - `editor`: Quill's own markup, which loads back into Quill unchanged.
 */
export type TextEditorHtml = 'semantic' | 'editor';

const EMPTY_HTML = ['<p></p>', '<p><br></p>', '<div></div>', '<div><br></div>'];

@Component({
  selector: 'eamx-text-editor',
  imports: [FormsModule, QuillEditorComponent],
  template: `
    <quill-editor
      class="w-full"
      [bounds]="bounds()"
      [modules]="modules()"
      [placeholder]="placeholder()"
      [readOnly]="readOnly()"
      [styles]="{ height: height() }"
      [theme]="theme()"
      [valueGetter]="getValue"
      [(ngModel)]="value"
      (onBlur)="touch.emit()"
      (onEditorCreated)="editorCreated.emit($event)"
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
  /** `bubble` shows the toolbar on selection; it needs `quill.bubble.css`. */
  readonly theme = input<'snow' | 'bubble'>('snow');
  /** Quill modules, e.g. a custom toolbar or keyboard bindings. */
  readonly modules = input<QuillModules | undefined>();
  readonly readOnly = input(false);
  /** Element the bubble toolbar and tooltips stay within. */
  readonly bounds = input<HTMLElement | undefined>();
  readonly html = input<TextEditorHtml>('semantic');

  readonly value = model<string>('');
  readonly touch = output<void>();
  /** The Quill instance, for features beyond the inputs above. */
  readonly editorCreated = output<Quill>();

  protected readonly getValue = (quill: Quill) => {
    const html =
      this.html() === 'editor' ? quill.root.innerHTML : quill.getSemanticHTML();
    return EMPTY_HTML.includes(html) ? null : html;
  };

  focus() {
    this.editor().quillEditor?.focus();
  }
}
