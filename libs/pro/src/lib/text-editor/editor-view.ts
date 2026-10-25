import { Component, input, ViewEncapsulation } from '@angular/core';
import { QuillViewComponent } from 'ngx-quill';

@Component({
  selector: 'vp-editor-view',
  imports: [QuillViewComponent],
  template: `<quill-view class="w-full" [content]="content()" /> `,
  styleUrls: ['./text-editor.scss'],
  encapsulation: ViewEncapsulation.None,
  host: { class: 'vp-text-editor' },
})
export class VpEditorView {
  readonly content = input.required<string>();
  readonly height = input<string>('200px');
}
