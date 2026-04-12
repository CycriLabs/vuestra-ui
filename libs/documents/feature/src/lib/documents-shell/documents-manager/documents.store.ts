import { computed, inject } from '@angular/core';
import { AttachmentDto } from '@eam-js/attachments/api';
import {
  composeMixins,
  Pagination,
  SelectedEntity,
} from '@eam-js/core/data-access';
import { injectQuery, keepPreviousData, QueryClient } from '@eam-js/core/http';
import {
  DOCUMENTS_KEYS,
  DocumentsApiService,
} from '@eam-js/documents/data-access';
import { lastValueFrom, Observable } from 'rxjs';

export class DocumentsStore extends composeMixins(
  Pagination,
  SelectedEntity('document')
) {
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(DocumentsApiService);

  readonly documentsQuery = injectQuery(() => ({
    queryKey: DOCUMENTS_KEYS.criteria(this.pageSize(), this.pageIndex()),
    queryFn: () =>
      lastValueFrom(
        this.service.read({
          $skip: this.offset(),
          $top: this.pageSize(),
          $sort: [
            {
              field: 'created',
              order: 'DESC',
            },
          ],
        })
      ),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 5,
  }));

  readonly totalCount = computed(
    () => this.documentsQuery.data()?.meta.totalCount || 0
  );
  readonly error = computed(() => this.documentsQuery.error()?.message || null);

  readonly selectedEntity = computed(() => {
    const id = this.selectedEntityId();
    return id
      ? this.documentsQuery.data()?.data.find(entity => entity.id === id) ||
          null
      : null;
  });

  loadDocument(document: AttachmentDto): Observable<Blob> {
    return this.service.download(document.id);
  }

  refresh() {
    this.queryClient.invalidateQueries({
      queryKey: DOCUMENTS_KEYS.all(),
    });
  }
}
