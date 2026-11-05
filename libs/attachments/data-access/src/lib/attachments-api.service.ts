import { inject, Service } from '@angular/core';
import {
  AttachmentDto,
  AttachmentsApi,
  AttachmentsFilterParamDto,
} from '@vuestra/attachments/api';
import { CollectionDto } from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import { Observable } from 'rxjs';

@Service()
export class AttachmentsApiService {
  private readonly rb = inject(RequestBuilder);

  read(
    query: AttachmentsFilterParamDto = {}
  ): Observable<CollectionDto<AttachmentDto>> {
    return this.rb.get<CollectionDto<AttachmentDto>>(
      AttachmentsApi.QUERY_ATTACHMENTS,
      {
        query,
      }
    );
  }

  download(id: string): Observable<Blob> {
    return this.rb.get<Blob>(AttachmentsApi.QUERY_DOWNLOAD, {
      responseType: 'blob',
      path: { id },
    });
  }
}
