import { inject, Injectable } from '@angular/core';
import {
  AttachmentDto,
  AttachmentsApi,
  AttachmentsFilterParamDto,
} from '@eam-js/attachments/api';
import { CollectionDto, RequestBuilder } from '@eam-js/core/http';
import { ProcessResponseDto } from '@eam-js/core/processes';
import { DocumentsApi } from '@eam-js/documents/api';
import { map, Observable } from 'rxjs';

export const DOCUMENTS_KEYS = {
  all: () => ['documents'],
  criteria: (pageSize: number, pageIndex: number) => [
    ...DOCUMENTS_KEYS.all(),
    pageSize,
    pageIndex,
  ],
};

@Injectable({ providedIn: 'root' })
export class DocumentsApiService {
  private readonly rb = inject(RequestBuilder);

  read(
    query: AttachmentsFilterParamDto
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

  upload(payload: FormData): Observable<AttachmentDto> {
    return this.rb
      .post<
        ProcessResponseDto<AttachmentDto>,
        FormData
      >(DocumentsApi.COMMAND_UPLOAD_DOCUMENT, { value: payload })
      .pipe(map(response => response.data));
  }
}
