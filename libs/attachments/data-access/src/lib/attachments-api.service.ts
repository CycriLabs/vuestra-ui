import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AttachmentDto, AttachmentsApi } from '@eam-js/attachments/api';
import {
  CollectionDto,
  CollectionRequestDto,
  createOptions,
} from '@eam-js/core/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AttachmentsApiService {
  private readonly http = inject(HttpClient);
  private readonly AttachmentsApi = inject(AttachmentsApi);

  read(
    params: HttpParams,
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<AttachmentDto>> {
    return this.http.get<CollectionDto<AttachmentDto>>(
      this.AttachmentsApi.queries.base(),
      createOptions({
        params,
        collectionParams,
      })
    );
  }

  download(id: string): Observable<Blob> {
    return this.http.get<Blob>(
      this.AttachmentsApi.queries.attachment(id),
      createOptions({
        responseType: 'blob',
      })
    );
  }
}
