import { Component, input, output } from '@angular/core';
import { AutofocusDirective } from '@vuestra/components/autofocus';
import { Input } from '@vuestra/components/input';
import { TranslocoDirective } from '@vuestra/core/i18n';

/** Inline input for the name of a new or renamed folder. */
@Component({
  selector: 'folder-name-input',
  imports: [TranslocoDirective, AutofocusDirective, Input],
  template: `
    <input
      *transloco="let t; prefix: 'documents.folders'"
      vxAutofocus
      vxInput
      [attr.aria-label]="t('name')"
      [placeholder]="t('name')"
      [value]="value()"
      (blur)="commit($any($event.target).value)"
      (keydown.enter)="$any($event.target).blur()"
      (keydown.escape)="cancel()"
    />
  `,
  host: {
    class: 'flex flex-col py-0.5',
    '[style.padding-left.rem]': '0.5 + depth() * 0.9',
  },
})
export class FolderNameInput {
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
