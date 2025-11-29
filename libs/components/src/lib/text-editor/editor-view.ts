import {
  ChangeDetectionStrategy,
  Component,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { QuillViewComponent } from 'ngx-quill';

@Component({
  selector: 'eamx-editor-view',
  imports: [QuillViewComponent],
  template: `<quill-view class="w-full" [content]="content()" /> `,
  styleUrls: ['./text-editor.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'eamx-text-editor' },
})
export class EditorView {
  readonly content = input.required<string>();
  readonly height = input<string>('200px');
}
