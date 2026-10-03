import { inject, Injectable } from '@angular/core';
import {
  AttachmentDto,
  AttachmentsApi,
  AttachmentsFilterParamDto,
} from '@eam-js/attachments/api';
import { CollectionDto } from '@eam-js/backend/api';
import { RequestBuilder } from '@eam-js/core/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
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
