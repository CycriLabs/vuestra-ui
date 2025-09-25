import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  AttachmentDto,
  AttachmentsApi,
  AttachmentsFilterParamDto,
} from '@eam-js/attachments/api';
import {
  CollectionDto,
  CollectionRequestDto,
  createOptions,
} from '@eam-js/core/http';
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
  private readonly http = inject(HttpClient);
  private readonly api = inject(DocumentsApi);
  private readonly attachmentsApi = inject(AttachmentsApi);

  read(
    filterParams: AttachmentsFilterParamDto,
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<AttachmentDto>> {
    const params = new HttpParams({
      fromObject: {
        ...filterParams,
        // businessModule: 'DOCUMENTS',
        // businessType: 'DOCUMENT',
      } satisfies AttachmentsFilterParamDto,
    });
    return this.http.get<CollectionDto<AttachmentDto>>(
      this.attachmentsApi.queries.base(),
      createOptions({
        params,
        collectionParams,
      })
    );
  }

  download(id: string): Observable<Blob> {
    return this.http.get<Blob>(
      this.attachmentsApi.queries.attachment(id),
      createOptions({
        responseType: 'blob',
      })
    );
  }

  upload(payload: FormData): Observable<AttachmentDto> {
    return this.http
      .post<
        ProcessResponseDto<AttachmentDto>
      >(this.api.commands.uploadDocument(), payload)
      .pipe(map(response => response.data));
  }
}
