import { TagInput } from '@vuestra/components/tag-input';
import { Component, computed, inject, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { DocumentsRepository } from '@vuestra/documents/data-access';
import { normalizeTag, TAG_SEPARATORS } from '../model/document-meta';

export interface TagsDialogData {
  /** Number of documents the tags are added to. */
  count: number;
}

/** Asks for tags to add to documents; closing without tags yields `undefined`. */
@Component({
  selector: 'tags-dialog',
  imports: [
    TranslocoDirective,
    Button,
    DialogImports,
    TagInput,
    FormFieldImports,
    Icon,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'documents'">
      <h2 icon="sell" vx-dialog-title>
        {{ t('bulk.add-tags-title', { count: data.count }) }}
      </h2>

      <div vx-dialog-content>
        <vx-form-field>
          <label for="tags-dialog-input" vxLabel>{{ t('details.tags') }}</label>
          <vx-tag-input
            #input
            id="tags-dialog-input"
            prefix="#"
            [normalize]="normalizeTag"
            [separators]="tagSeparators"
            [suggestions]="suggestions()"
            [(value)]="tags"
          />
        </vx-form-field>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          (click)="dialogRef.close()"
        >
          {{ t('actions.cancel') }}
        </button>
        <button type="button" vx-button (click)="input.commit(); add()">
          <vx-icon>sell</vx-icon>
          {{ t('bulk.add-tags') }}
        </button>
      </div>
    </ng-container>
  `,
})
export class TagsDialog {
  protected readonly data = inject<TagsDialogData>(DIALOG_DATA);
  protected readonly dialogRef = inject<DialogRef<string[]>>(DialogRef);
  private readonly repository = inject(DocumentsRepository);

  private readonly tagsQuery = injectQuery(() => this.repository.tags());
  protected readonly suggestions = computed(
    () => this.tagsQuery.data()?.data.map(tag => tag.name) ?? []
  );
  protected readonly tags = signal<string[]>([]);
  protected readonly normalizeTag = normalizeTag;
  protected readonly tagSeparators = TAG_SEPARATORS;

  protected add() {
    const tags = this.tags();
    this.dialogRef.close(tags.length ? tags : undefined);
  }
}
