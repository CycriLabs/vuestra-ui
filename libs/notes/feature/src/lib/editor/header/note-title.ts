import {
  afterRenderEffect,
  Component,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { NoteEditorStore } from '../note-editor-store';

/**
 * Editable note title. Enter moves the focus into the content (via the
 * `submitted` DOM event the editors listen to).
 */
@Component({
  selector: 'note-title',
  imports: [TranslocoDirective],
  template: `
    <textarea
      *transloco="let t; prefix: 'notesApp'"
      #input
      class="placeholder:text-on-muted/60 w-full resize-none overflow-hidden bg-transparent outline-none"
      rows="1"
      [attr.aria-label]="t('editor.title')"
      [class.font-semibold]="!compact()"
      [class.leading-tight]="!compact()"
      [class.text-3xl]="!compact()"
      [class.text-sm]="compact()"
      [placeholder]="t('untitled')"
      [value]="store.name()"
      (input)="onInput($any($event.target))"
      (keydown.enter)="onEnter($event)"
    ></textarea>
  `,
  host: { class: 'block' },
})
export class NoteTitle {
  readonly compact = input(false);
  /** Focus the title once when the note has none yet. */
  readonly autofocusEmpty = input(false);

  protected readonly store = inject(NoteEditorStore);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly input = viewChild<ElementRef<HTMLTextAreaElement>>('input');

  private autofocused = false;

  constructor() {
    afterRenderEffect(() => {
      this.store.name();
      const input = this.input()?.nativeElement;
      if (!input) {
        return;
      }
      this.resize(input);
      if (this.autofocusEmpty() && !this.autofocused && !this.store.name()) {
        this.autofocused = true;
        input.focus();
      }
    });
  }

  focus() {
    const input = this.input()?.nativeElement;
    input?.focus();
    input?.setSelectionRange(input.value.length, input.value.length);
  }

  protected onInput(textarea: HTMLTextAreaElement) {
    const value = textarea.value.replace(/\n/g, ' ');
    this.store.setName(value);
    this.resize(textarea);
  }

  protected onEnter(event: Event) {
    event.preventDefault();
    this.host.nativeElement.dispatchEvent(
      new CustomEvent('titleSubmitted', { bubbles: true })
    );
  }

  private resize(textarea: HTMLTextAreaElement) {
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  }
}
