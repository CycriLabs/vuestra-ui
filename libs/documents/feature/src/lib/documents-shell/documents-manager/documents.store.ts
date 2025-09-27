import { computed, inject } from '@angular/core';
import { AttachmentDto } from '@eam-js/attachments/api';
import { composeMixins, Pagination } from '@eam-js/core/data-access';
import { injectQuery, QueryClient } from '@eam-js/core/http';
import {
  DOCUMENTS_KEYS,
  DocumentsApiService,
} from '@eam-js/documents/data-access';
import { linkedQueryParam } from '@eam-js/utilities/inject';
import { lastValueFrom, Observable } from 'rxjs';

export class DocumentsStore extends composeMixins(Pagination) {
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(DocumentsApiService);

  private readonly queryParamDocumentId = linkedQueryParam<string>('document');

  readonly documentsQuery = injectQuery(() => ({
    queryKey: DOCUMENTS_KEYS.criteria(this.pageSize(), this.pageIndex()),
    queryFn: () =>
      lastValueFrom(
        this.service.read({}, { $skip: this.offset(), $top: this.pageSize() })
      ),
  }));

  readonly totalCount = computed(
    () => this.documentsQuery.data()?.meta.totalCount || 0
  );

  readonly selectedEntity = computed(() => {
    const id = this.queryParamDocumentId();
    return id
      ? this.documentsQuery.data()?.data.find(entity => entity.id === id) ||
          null
      : null;
  });

  loadDocument(document: AttachmentDto): Observable<Blob> {
    return this.service.download(document.id);
  }

  selectEntity(entity: AttachmentDto) {
    this.queryParamDocumentId.update(current =>
      current !== entity.id ? entity.id : null
    );
  }

  deselectEntity() {
    this.queryParamDocumentId.set(null);
  }

  refresh() {
    this.queryClient.invalidateQueries({
      queryKey: DOCUMENTS_KEYS.all(),
    });
  }
}
