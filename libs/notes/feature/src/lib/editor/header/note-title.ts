import {
  afterRenderEffect,
  Component,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { NoteEditorStore } from '../note-editor-store';

/**
 * Editable note title. Enter moves the focus into the content (via the
 * `submitted` DOM event the editors listen to).
 */
@Component({
  selector: 'note-title',
  imports: [TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      @if (compact()) {
        <input
          #input
          class="placeholder:text-muted-foreground/60 block h-7 w-full bg-transparent text-sm outline-none"
          [attr.aria-label]="t('editor.title')"
          [placeholder]="t('untitled')"
          [value]="store.name()"
          (input)="onInput($any($event.target))"
          (keydown.enter)="onEnter($event)"
        />
      } @else {
        <textarea
          #input
          class="placeholder:text-muted-foreground/60 w-full resize-none overflow-hidden bg-transparent text-3xl leading-tight font-semibold outline-none"
          rows="1"
          [attr.aria-label]="t('editor.title')"
          [placeholder]="t('untitled')"
          [value]="store.name()"
          (input)="onInput($any($event.target))"
          (keydown.enter)="onEnter($event)"
        ></textarea>
      }
    </ng-container>
  `,
  host: { class: 'block' },
})
export class NoteTitle {
  readonly compact = input(false);
  /** Focus the title once when the note has none yet. */
  readonly autofocusEmpty = input(false);

  protected readonly store = inject(NoteEditorStore);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly input =
    viewChild<ElementRef<HTMLTextAreaElement | HTMLInputElement>>('input');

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

  protected onInput(input: HTMLTextAreaElement | HTMLInputElement) {
    const value = input.value.replace(/\n/g, ' ');
    this.store.setName(value);
    this.resize(input);
  }

  protected onEnter(event: Event) {
    event.preventDefault();
    this.host.nativeElement.dispatchEvent(
      new CustomEvent('titleSubmitted', { bubbles: true })
    );
  }

  /** Grows the textarea with the title; the compact input stays one line. */
  private resize(input: HTMLTextAreaElement | HTMLInputElement) {
    if (input instanceof HTMLTextAreaElement) {
      input.style.height = 'auto';
      input.style.height = `${input.scrollHeight}px`;
    }
  }
}
