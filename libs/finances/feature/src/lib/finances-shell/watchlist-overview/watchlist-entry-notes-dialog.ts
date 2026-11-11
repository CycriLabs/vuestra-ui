import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, maxLength, submit } from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Textarea } from '@vuestra/components/textarea';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { WATCHLIST_NOTES_MAX_LENGTH } from '@vuestra/finances/api';

export interface WatchlistEntryNotesDialogData {
  name: string;
  ticker: string;
  /** The current note; `null` if there is none. */
  notes: string | null;
}

export interface WatchlistEntryNotesDialogResult {
  /** The trimmed note; `null` to clear it. */
  notes: string | null;
}

/**
 * Writes, changes or clears the note of a watched security. Closes with the
 * trimmed note, `null` for a blank one, or with `null` itself if cancelled.
 */
@Component({
  selector: 'watchlist-entry-notes-dialog',
  imports: [
    Button,
    DialogImports,
    FormField,
    FormFieldImports,
    Icon,
    Textarea,
    TranslocoDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'finances.sec-watchlist.notes'"
      (submit)="onSave($event)"
    >
      <div icon="edit_note" vx-dialog-title>
        {{ t('dialog-title', { ticker: data.ticker }) }}
      </div>

      <div vx-dialog-content>
        <vx-form-field>
          <label for="watchlist-entry-notes" vxLabel>
            {{ t('label', { name: data.name }) }}
          </label>
          <textarea
            id="watchlist-entry-notes"
            rows="6"
            vxTextarea
            [formField]="form.notes"
            [placeholder]="t('placeholder')"
          ></textarea>
          <vx-hint>{{ t('hint') }}</vx-hint>
        </vx-form-field>
        <div
          class="text-muted-foreground mt-1 text-end text-xs tabular-nums"
          data-test="note-length"
        >
          {{ length() }} / {{ maxLength }}
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          class="mr-auto"
          type="button"
          variant="secondary"
          vx-button
          [disabled]="length() === 0"
          (click)="onClear()"
        >
          <vx-icon>backspace</vx-icon> {{ t('clear') }}
        </button>
        <button
          type="button"
          variant="outline"
          vx-button
          (click)="dialogRef.close(null)"
        >
          {{ t('cancel') }}
        </button>
        <button type="submit" vx-button>
          <vx-icon>save</vx-icon> {{ t('save') }}
        </button>
      </div>
    </form>
  `,
})
export class WatchlistEntryNotesDialog {
  protected readonly dialogRef =
    inject<DialogRef<WatchlistEntryNotesDialogResult | null>>(DialogRef);
  protected readonly data = inject<WatchlistEntryNotesDialogData>(DIALOG_DATA);

  protected readonly maxLength = WATCHLIST_NOTES_MAX_LENGTH;

  protected readonly model = signal({ notes: this.data.notes ?? '' });
  protected readonly form = form(this.model, path => {
    maxLength(path.notes, WATCHLIST_NOTES_MAX_LENGTH);
  });

  protected readonly length = computed(() => this.model().notes.length);

  onClear() {
    this.form.notes().value.set('');
  }

  onSave(event: Event) {
    event.preventDefault();
    submit(this.form, async field => {
      this.dialogRef.close({
        notes: field.notes().value().trim() || null,
      });
    });
  }
}
