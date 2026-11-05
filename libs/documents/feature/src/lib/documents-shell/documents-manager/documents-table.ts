import { Component, inject } from '@angular/core';
import { fileIcon, fileSize } from '@vuestra/attachments/shared';
import { Icon } from '@vuestra/components/icon';
import {
  CellDef,
  DataTable,
  TableColumn,
  TableSort,
  templateColumn,
} from '@vuestra/components/table';
import { Tag } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TranslocoDatePipe } from '@vuestra/core/l10n';
import { DocumentDto } from '@vuestra/documents/api';
import { DOCUMENTS_DRAG_TYPE } from '../../model/drag';
import { DocumentStatusTag } from '../../shared/document-status-tag';
import { DocumentsStore } from './documents.store';

const I18N = 'documents.columns';

/** The documents as a table with selection, sortable and paged by the server. */
@Component({
  selector: 'documents-table',
  imports: [
    TranslocoDirective,
    TranslocoDatePipe,
    CellDef,
    DataTable,
    DocumentStatusTag,
    Icon,
    Tag,
  ],
  template: `
    <vx-data-table
      *transloco="let t; prefix: 'documents'"
      emptyLabel="documents.empty.title"
      selectable
      [columns]="columns"
      [data]="store.documents()"
      [loading]="store.documentsQuery.isFetching()"
      [pageIndex]="store.params.page()"
      [pageSize]="store.params.pageSize()"
      [rowId]="rowId"
      [selected]="store.selected()"
      [sort]="sort()"
      [totalItems]="store.totalCount()"
      (rowClick)="store.open($event)"
      (selectedChange)="store.selected.set([...$event])"
      (stateChange)="store.setTableState($event)"
    >
      <ng-template let-document vxCellDef="displayName">
        <span
          class="flex cursor-pointer items-center gap-2"
          draggable="true"
          (dragstart)="onDragStart($event, document)"
        >
          <vx-icon class="text-muted-foreground" size="s">{{
            icon(document)
          }}</vx-icon>
          <span class="flex min-w-0 flex-col">
            <span class="truncate font-medium">{{ document.displayName }}</span>
            @if (document.tags.length) {
              <span class="flex flex-wrap gap-1">
                @for (tag of document.tags; track tag) {
                  <vx-tag>#{{ tag }}</vx-tag>
                }
              </span>
            }
          </span>
        </span>
      </ng-template>

      <ng-template let-document vxCellDef="documentType">
        @if (document.documentType) {
          {{ t('types.' + document.documentType) }}
        }
      </ng-template>

      <ng-template let-document vxCellDef="status">
        <document-status-tag [status]="document.status" />
      </ng-template>

      <ng-template let-document vxCellDef="size">
        <span class="whitespace-nowrap tabular-nums">{{ size(document) }}</span>
      </ng-template>

      <ng-template let-document vxCellDef="updated">
        <span class="whitespace-nowrap">{{
          document.updated | translocoDate: { dateStyle: 'medium' }
        }}</span>
      </ng-template>
    </vx-data-table>
  `,
  host: { class: 'flex min-h-0 flex-col' },
})
export class DocumentsTable {
  protected readonly store = inject(DocumentsStore);

  protected readonly columns: TableColumn<DocumentDto>[] = [
    templateColumn<DocumentDto>('displayName', `${I18N}.name`, {
      sortable: true,
    }),
    templateColumn<DocumentDto>('documentType', `${I18N}.type`, {
      sortable: true,
      width: '12rem',
    }),
    templateColumn<DocumentDto>('status', `${I18N}.status`, {
      sortable: true,
      width: '8rem',
    }),
    templateColumn<DocumentDto>('size', `${I18N}.size`, {
      sortable: true,
      align: 'end',
      width: '7rem',
    }),
    templateColumn<DocumentDto>('updated', `${I18N}.updated`, {
      sortable: true,
      width: '9rem',
    }),
  ];

  protected readonly rowId = (document: DocumentDto) => document.id;

  protected sort(): TableSort {
    const sort = this.store.params.sort();
    return { columnId: sort.field, direction: sort.direction };
  }

  protected icon(document: DocumentDto) {
    return fileIcon(document.fileType);
  }

  protected size(document: DocumentDto) {
    return fileSize(document.size);
  }

  protected onDragStart(event: DragEvent, document: DocumentDto) {
    const ids = this.store.isSelected(document)
      ? this.store.selected().map(selected => selected.id)
      : [document.id];
    event.dataTransfer?.setData(DOCUMENTS_DRAG_TYPE, JSON.stringify(ids));
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
    }
  }
}
