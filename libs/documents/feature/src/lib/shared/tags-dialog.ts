import { Component, computed, inject, signal } from '@angular/core';
import { Button } from '@eam-js/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { injectQuery } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { DocumentsRepository } from '@eam-js/documents/data-access';
import { DocumentTagsInput } from './document-tags-input';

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
    DocumentTagsInput,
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
          <document-tags-input
            #input
            inputId="tags-dialog-input"
            [suggestions]="suggestions()"
            [(tags)]="tags"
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

  protected add() {
    const tags = this.tags();
    this.dialogRef.close(tags.length ? tags : undefined);
  }
}
