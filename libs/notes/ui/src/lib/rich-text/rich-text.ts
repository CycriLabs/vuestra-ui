import {
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  untracked,
  ViewEncapsulation,
} from '@angular/core';
import { TextEditorComponent } from '@eam-js/components/text-editor';
import { QuillModules } from 'ngx-quill';
import type Quill from 'quill';
import type { Range } from 'quill';
import { registerNoteLinks } from './note-link-blot';

export interface LinkTrigger {
  /** Viewport coordinates of the caret, to position a picker. */
  left: number;
  top: number;
}

const EMPTY_HTML = '<p><br></p>';

const TOOLBAR = [
  ['bold', 'italic', 'underline', 'strike', 'code'],
  [{ header: 1 }, { header: 2 }, 'blockquote', 'code-block'],
  [{ list: 'bullet' }, { list: 'ordered' }, { list: 'check' }],
  ['link', 'clean'],
];

/** Markdown-like shortcuts at the start of a line, triggered by space. */
const LINE_SHORTCUTS: Record<string, [string, unknown]> = {
  '#': ['header', 1],
  '##': ['header', 2],
  '###': ['header', 3],
  '>': ['blockquote', true],
  '```': ['code-block', true],
};

/**
 * A rich text block: `eamx-text-editor` with the bubble theme (formatting
 * appears on selection), note links and block navigation. Emits HTML in
 * Quill's own format, which round-trips losslessly.
 */
@Component({
  selector: 'rich-text',
  imports: [TextEditorComponent],
  template: `
    <eamx-text-editor
      height="auto"
      html="editor"
      theme="bubble"
      [bounds]="host.nativeElement"
      [modules]="modules"
      [placeholder]="placeholder()"
      [readOnly]="readOnly()"
      [value]="initialHtml()"
      (editorCreated)="init($event)"
      (valueChange)="onValue($event)"
    />
  `,
  styleUrl: './rich-text.scss',
  encapsulation: ViewEncapsulation.None,
  host: { class: 'notes-rich-text' },
})
export class RichText {
  /** Identifies the editor among others, e.g. the ID of its page block. */
  readonly key = input('');
  readonly html = input('');
  readonly placeholder = input('');
  readonly readOnly = input(false);

  readonly htmlChange = output<string>();
  /** `[[` was typed; the caller shows a note picker and calls {@link insertNoteLink}. */
  readonly linkTrigger = output<LinkTrigger>();
  /** Images or files pasted/dropped; they're not embedded into the HTML. */
  readonly files = output<File[]>();
  readonly openNote = output<string>();
  /** Arrow up at the start / down at the end, to move to adjacent blocks. */
  readonly leave = output<'up' | 'down'>();
  /** Backspace in an empty block. */
  readonly removeEmpty = output<void>();
  readonly focused = output<boolean>();

  protected readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  /** Later changes are applied by {@link apply}, see there. */
  protected readonly initialHtml = computed(() => untracked(this.html));
  protected readonly modules: QuillModules = {
    toolbar: TOOLBAR,
    uploader: {
      handler: (_range: Range, files: File[]) => this.files.emit(files),
    },
    keyboard: { bindings: this.bindings() },
  };

  private quill: Quill | null = null;
  private lastHtml = '';
  private linkRange: Range | null = null;

  constructor() {
    registerNoteLinks();
    effect(() => {
      const html = this.html();
      untracked(() => this.apply(html));
    });
  }

  focus(position: 'start' | 'end' = 'end') {
    const quill = this.quill;
    if (!quill) {
      return;
    }
    quill.focus();
    quill.setSelection(position === 'start' ? 0 : quill.getLength(), 0, 'user');
  }

  /** Replaces the `[[` that triggered {@link linkTrigger} with a note link. */
  insertNoteLink(id: string, title: string) {
    const quill = this.quill;
    if (!quill) {
      return;
    }
    const range = this.linkRange ?? quill.getSelection(true);
    this.linkRange = null;
    const start = Math.max(0, range.index - 2);
    const before = quill.getText(start, 2);
    if (before === '[[') {
      quill.deleteText(start, 2, 'user');
    }
    const index = before === '[[' ? start : range.index;
    quill.insertText(index, title, { noteLink: id }, 'user');
    quill.insertText(index + title.length, ' ', { noteLink: false }, 'user');
    quill.setSelection(index + title.length + 1, 0, 'user');
  }

  /** Called when the note picker was dismissed. */
  cancelNoteLink() {
    this.linkRange = null;
    this.quill?.focus();
  }

  protected onValue(value: string | null) {
    const html = value ?? '';
    if (html === this.lastHtml) {
      return;
    }
    this.lastHtml = html;
    this.htmlChange.emit(html);
    this.detectLinkTrigger();
  }

  protected init(quill: Quill) {
    this.quill = quill;
    this.lastHtml = this.initialHtml();
    this.apply(this.html());
    const onSelection = (range: Range | null, old: Range | null) => {
      if (!range !== !old) {
        this.focused.emit(!!range);
      }
    };
    quill.on('selection-change', onSelection);
    // Quill reports the blur when the block is removed
    this.destroyRef.onDestroy(() => quill.off('selection-change', onSelection));
    quill.root.addEventListener('click', event => {
      const link = (event.target as HTMLElement).closest<HTMLElement>(
        'a[data-note-link]'
      );
      if (link) {
        event.preventDefault();
        this.openNote.emit(link.getAttribute('data-note-link') ?? '');
      }
    });
  }

  /**
   * Applies external HTML, e.g. on undo, without echoing it and keeps the
   * caret. A `value` binding would move the caret, and it would miss an undo
   * back to the last bound value that happens before change detection runs.
   */
  private apply(html: string) {
    const quill = this.quill;
    if (!quill || html === this.lastHtml) {
      return;
    }
    this.lastHtml = html;
    const selection = quill.hasFocus() ? quill.getSelection() : null;
    quill.setContents(quill.clipboard.convert({ html }), 'silent');
    if (selection) {
      quill.setSelection(
        Math.min(selection.index, quill.getLength() - 1),
        0,
        'silent'
      );
    }
  }

  private detectLinkTrigger() {
    const quill = this.quill;
    const range = quill?.getSelection();
    if (!quill || !range || range.index < 2) {
      return;
    }
    if (quill.getText(range.index - 2, 2) !== '[[') {
      return;
    }
    this.linkRange = range;
    const bounds = quill.getBounds(range.index);
    const rect = quill.root.getBoundingClientRect();
    this.linkTrigger.emit({
      left: rect.left + (bounds?.left ?? 0),
      top: rect.top + (bounds?.bottom ?? 0),
    });
  }

  private bindings() {
    return {
      lineShortcut: {
        key: ' ',
        collapsed: true,
        prefix: /^(#{1,3}|>|```)$/,
        handler: (range: Range, context: { prefix: string }) => {
          const quill = this.quill;
          const shortcut = LINE_SHORTCUTS[context.prefix];
          if (!quill || !shortcut) {
            return true;
          }
          const length = context.prefix.length;
          quill.deleteText(range.index - length, length, 'user');
          quill.formatLine(
            range.index - length,
            1,
            shortcut[0],
            shortcut[1],
            'user'
          );
          return false;
        },
      },
      leaveUp: {
        key: 'ArrowUp',
        collapsed: true,
        handler: (range: Range) => {
          if (range.index === 0 || this.onFirstLine(range)) {
            this.leave.emit('up');
            return false;
          }
          return true;
        },
      },
      leaveDown: {
        key: 'ArrowDown',
        collapsed: true,
        handler: (range: Range) => {
          if (this.onLastLine(range)) {
            this.leave.emit('down');
            return false;
          }
          return true;
        },
      },
      removeEmpty: {
        key: 'Backspace',
        collapsed: true,
        handler: (range: Range) => {
          if (range.index === 0 && this.quill?.root.innerHTML === EMPTY_HTML) {
            this.removeEmpty.emit();
            return false;
          }
          return true;
        },
      },
    };
  }

  private onFirstLine(range: Range): boolean {
    const quill = this.quill;
    if (!quill) {
      return false;
    }
    const caret = quill.getBounds(range.index);
    const first = quill.getBounds(0);
    return !!caret && !!first && caret.top <= first.top + 2;
  }

  private onLastLine(range: Range): boolean {
    const quill = this.quill;
    if (!quill) {
      return false;
    }
    const caret = quill.getBounds(range.index);
    const last = quill.getBounds(quill.getLength() - 1);
    return !!caret && !!last && caret.bottom >= last.bottom - 2;
  }
}
