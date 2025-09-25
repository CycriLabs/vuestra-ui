import { computed, inject } from '@angular/core';
import { AttachmentDto } from '@eam-js/attachments/api';
import { BaseStore, Pagination } from '@eam-js/core/data-access';
import { injectQuery, QueryClient } from '@eam-js/core/http';
import {
  DOCUMENTS_KEYS,
  DocumentsApiService,
} from '@eam-js/documents/data-access';
import { lastValueFrom, Observable } from 'rxjs';

export class DocumentsStore extends Pagination(BaseStore) {
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(DocumentsApiService);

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

  loadDocument(document: AttachmentDto): Observable<Blob> {
    return this.service.download(document.id);
  }

  refresh() {
    this.queryClient.invalidateQueries({
      queryKey: DOCUMENTS_KEYS.all(),
    });
  }
}
