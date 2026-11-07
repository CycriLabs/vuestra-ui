import { Component, computed, inject } from '@angular/core';
import { AttachmentStatus } from '@vuestra/attachments/api';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { canTransition } from '../../model/document-meta';
import { DocumentsActions } from '../../state/documents-actions';
import { DocumentsStore } from './documents.store';

/** Actions on the selected documents. */
@Component({
  selector: 'documents-bulk-bar',
  imports: [TranslocoDirective, Button, Icon],
  template: `
    <div
      *transloco="let t; prefix: 'documents.bulk'"
      class="bg-secondary text-secondary-foreground flex flex-wrap items-center gap-2 rounded-md px-3 py-2"
      role="toolbar"
      [attr.aria-label]="t('label')"
    >
      <span class="mr-2 text-sm font-medium">
        {{ t('selected', { count: selected().length }) }}
      </span>

      @if (inTrash()) {
        <button
          size="sm"
          variant="outline"
          vx-button
          [disabled]="actions.pending()"
          (click)="run(actions.restore(selected()))"
        >
          <vx-icon size="s">restore_from_trash</vx-icon> {{ t('restore') }}
        </button>
      } @else {
        <button
          size="sm"
          variant="outline"
          vx-button
          [disabled]="actions.pending()"
          (click)="run(actions.move(selected()))"
        >
          <vx-icon size="s">drive_file_move</vx-icon> {{ t('move') }}
        </button>
        <button
          size="sm"
          variant="outline"
          vx-button
          [disabled]="actions.pending()"
          (click)="run(actions.addTags(selected()))"
        >
          <vx-icon size="s">sell</vx-icon> {{ t('add-tags') }}
        </button>
        @if (canPublish()) {
          <button
            size="sm"
            variant="outline"
            vx-button
            [disabled]="actions.pending()"
            (click)="run(actions.setStatus(selected(), statuses.PUBLISHED))"
          >
            <vx-icon size="s">task</vx-icon> {{ t('publish') }}
          </button>
        }
        @if (canArchive()) {
          <button
            size="sm"
            variant="outline"
            vx-button
            [disabled]="actions.pending()"
            (click)="run(actions.setStatus(selected(), statuses.ARCHIVED))"
          >
            <vx-icon size="s">archive</vx-icon> {{ t('archive') }}
          </button>
        }
        <button
          size="sm"
          variant="outline"
          vx-button
          [disabled]="actions.pending()"
          (click)="run(actions.delete(selected()))"
        >
          <vx-icon size="s">delete</vx-icon> {{ t('delete') }}
        </button>
      }

      <button
        class="ml-auto"
        size="sm"
        variant="none"
        vx-button
        (click)="store.clearSelection()"
      >
        {{ t('clear') }}
      </button>
    </div>
  `,
})
export class DocumentsBulkBar {
  protected readonly store = inject(DocumentsStore);
  protected readonly actions = inject(DocumentsActions);

  protected readonly statuses = AttachmentStatus;
  protected readonly selected = this.store.selected;
  protected readonly inTrash = computed(
    () => this.store.params.view() === 'trash'
  );
  protected readonly canPublish = computed(() =>
    this.selected().some(document =>
      canTransition(document.status, AttachmentStatus.PUBLISHED)
    )
  );
  protected readonly canArchive = computed(() =>
    this.selected().some(document =>
      canTransition(document.status, AttachmentStatus.ARCHIVED)
    )
  );

  /** Runs a bulk action; the selection is cleared once it is done. */
  protected async run(action: Promise<boolean>) {
    if (await action) {
      this.store.clearSelection();
    }
  }
}
