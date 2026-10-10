import { Component, input, output } from '@angular/core';
import { AutofocusDirective } from '@eam-js/components/autofocus';
import { TranslocoDirective } from '@eam-js/core/i18n';

/** Inline input for the name of a new or renamed notebook. */
@Component({
  selector: 'notebook-name-input',
  imports: [TranslocoDirective, AutofocusDirective],
  template: `
    <input
      *transloco="let t; prefix: 'notesApp'"
      class="bg-background border-primary my-0.5 h-8 rounded-md border px-2 text-sm outline-none"
      eamxAutofocus
      [attr.aria-label]="t('notebook.name')"
      [placeholder]="t('notebook.name')"
      [style.margin-left.rem]="0.5 + depth() * 0.9"
      [value]="value()"
      (blur)="commit($any($event.target).value)"
      (keydown.enter)="$any($event.target).blur()"
      (keydown.escape)="cancel()"
    />
  `,
  host: { class: 'flex flex-col' },
})
export class NotebookNameInput {
  readonly value = input('');
  readonly depth = input(0);

  /** The entered name, on enter or blur. */
  readonly committed = output<string>();
  readonly cancelled = output<void>();

  private done = false;

  protected commit(value: string) {
    if (!this.done) {
      this.done = true;
      this.committed.emit(value);
    }
  }

  protected cancel() {
    // removing the input blurs it, which must not commit
    this.done = true;
    this.cancelled.emit();
  }
}
