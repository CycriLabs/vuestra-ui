import { Component, computed, inject, signal } from '@angular/core';
import { AutofocusDirective } from '@eam-js/components/autofocus';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { fuzzyScore } from '../model/highlight';
import { injectNotebooks, notebookPath } from '../state/inject-notebooks';

export interface NotebookPickerData {
  current: string | null;
}

/** `null` = no notebook (inbox); closing without choice yields `undefined`. */
export type NotebookPickerResult = string | null;

interface Option {
  id: string | null;
  label: string;
  color: string | null;
}

@Component({
  selector: 'notebook-picker',
  imports: [TranslocoDirective, AutofocusDirective, DialogImports, Icon, Input],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      <h2 eamx-dialog-title icon="drive_file_move">{{ t('move.title') }}</h2>
      <div class="flex flex-col gap-2" eamx-dialog-content>
        <input
          eamxAutofocus
          eamxInput
          [attr.aria-label]="t('move.filter')"
          [placeholder]="t('move.filter')"
          [value]="query()"
          (input)="onInput($any($event.target).value)"
          (keydown)="onKeydown($event)"
        />
        <div class="flex max-h-80 flex-col overflow-y-auto" role="listbox">
          @for (option of options(); track option.id) {
            <button
              class="hover:bg-muted flex items-center gap-2 rounded-md px-2 py-2 text-left text-sm"
              role="option"
              type="button"
              [attr.aria-selected]="$index === active()"
              [class.bg-muted]="$index === active()"
              (click)="choose(option)"
            >
              @if (option.id) {
                <span
                  class="size-2.5 rounded-full"
                  [style.background]="option.color"
                ></span>
              } @else {
                <eamx-icon size="s">inbox</eamx-icon>
              }
              <span class="grow truncate">{{
                option.id ? option.label : t('views.inbox')
              }}</span>
              @if (option.id === data.current) {
                <eamx-icon size="s">check</eamx-icon>
              }
            </button>
          }
        </div>
      </div>
    </ng-container>
  `,
})
export class NotebookPicker {
  protected readonly data = inject<NotebookPickerData>(DIALOG_DATA);
  private readonly dialogRef =
    inject<DialogRef<NotebookPickerResult>>(DialogRef);
  private readonly notebooks = injectNotebooks();

  protected readonly query = signal('');
  protected readonly active = signal(0);

  protected readonly options = computed<Option[]>(() => {
    const byId = this.notebooks.byId();
    const all: Option[] = [
      { id: null, label: '', color: null },
      ...this.notebooks.list().map(n => ({
        id: n.id,
        label: notebookPath(n, byId),
        color: n.color,
      })),
    ];
    const query = this.query().trim();
    if (!query) {
      return all.sort((a, b) => a.label.localeCompare(b.label));
    }
    return all
      .filter(o => o.id)
      .map(o => ({ o, score: fuzzyScore(o.label, query) }))
      .filter(({ score }) => score >= 0)
      .sort((a, b) => b.score - a.score)
      .map(({ o }) => o);
  });

  protected onInput(value: string) {
    this.query.set(value);
    this.active.set(0);
  }

  protected onKeydown(event: KeyboardEvent) {
    const count = this.options().length;
    if (event.key === 'ArrowDown') {
      this.active.update(i => (i + 1) % Math.max(count, 1));
    } else if (event.key === 'ArrowUp') {
      this.active.update(i => (i - 1 + count) % Math.max(count, 1));
    } else if (event.key === 'Enter') {
      const option = this.options()[this.active()];
      if (option) {
        this.choose(option);
      }
    } else if (event.key === 'Escape') {
      this.dialogRef.close();
    } else {
      return;
    }
    event.preventDefault();
  }

  protected choose(option: Option) {
    this.dialogRef.close(option.id);
  }
}
