import { Component, inject } from '@angular/core';
import { fileIcon, fileSize } from '@vuestra/attachments/shared';
import { CardImports } from '@vuestra/components/card';
import { Checkbox } from '@vuestra/components/checkbox';
import { Icon } from '@vuestra/components/icon';
import { PageEvent, Paginator } from '@vuestra/components/paginator';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { DocumentDto } from '@vuestra/documents/api';
import { DOCUMENTS_DRAG_TYPE } from '../../model/drag';
import { DocumentStatusTag } from '../../shared/document-status-tag';
import { DocumentsStore } from './documents.store';

/** The documents as cards, with selection and paging. */
@Component({
  selector: 'documents-grid',
  imports: [
    TranslocoDirective,
    CardImports,
    Checkbox,
    DocumentStatusTag,
    Icon,
    Paginator,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'documents'">
      <ul
        class="grid grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-3"
        [attr.aria-label]="t('grid.label')"
        [class.opacity-60]="store.documentsQuery.isFetching()"
      >
        @for (document of store.documents(); track document.id) {
          <li draggable="true" (dragstart)="onDragStart($event, document)">
            <vx-card
              class="hover:border-primary h-full cursor-pointer py-3 transition-colors"
              [class.border-primary]="store.isSelected(document)"
              (click)="store.open(document)"
            >
              <vx-card-content class="flex flex-col gap-2 px-3">
                <div class="flex items-start justify-between gap-2">
                  <vx-checkbox
                    [ariaLabel]="
                      t('grid.select', { name: document.displayName })
                    "
                    [checked]="store.isSelected(document)"
                    (checkedChange)="store.toggle(document, $event)"
                    (click)="$event.stopPropagation()"
                  />
                  <document-status-tag [status]="document.status" />
                </div>
                <div
                  class="bg-muted text-muted-foreground flex h-20 items-center justify-center rounded-md"
                >
                  <vx-icon size="l">{{ icon(document) }}</vx-icon>
                </div>
                <div
                  class="truncate font-medium"
                  [title]="document.displayName"
                >
                  {{ document.displayName }}
                </div>
                <div
                  class="text-muted-foreground flex justify-between gap-2 text-xs"
                >
                  <span class="truncate">{{
                    document.documentType
                      ? t('types.' + document.documentType)
                      : t('types.none')
                  }}</span>
                  <span class="tabular-nums">{{ size(document) }}</span>
                </div>
              </vx-card-content>
            </vx-card>
          </li>
        }
      </ul>

      @if (store.totalCount() > 0) {
        <vx-paginator
          align="end"
          class="mt-3 block"
          showPageSizeSelector
          [currentPage]="store.params.page()"
          [pageSize]="store.params.pageSize()"
          [totalItems]="store.totalCount()"
          (page)="onPage($event)"
        />
      }
    </ng-container>
  `,
})
export class DocumentsGrid {
  protected readonly store = inject(DocumentsStore);

  protected icon(document: DocumentDto) {
    return fileIcon(document.fileType);
  }

  protected size(document: DocumentDto) {
    return fileSize(document.size);
  }

  protected onPage(event: PageEvent) {
    this.store.params.setPage(event.pageIndex, event.pageSize);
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
