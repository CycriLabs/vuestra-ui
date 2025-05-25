import { HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AttachmentDto, AttachmentsApi } from '@eam-js/attachments/api';
import {
  CollectionDto,
  CollectionRequestDto,
  HttpClientService,
} from '@eam-js/core/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AttachmentsApiService {
  readonly #http = inject(HttpClientService);
  private readonly AttachmentsApi = inject(AttachmentsApi);

  read(
    params: HttpParams,
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<AttachmentDto>> {
    return this.#http.get<CollectionDto<AttachmentDto>>(
      this.AttachmentsApi.queries.base(),
      {
        params,
        collectionParams,
      }
    );
  }

  download(id: string): Observable<Blob> {
    return this.#http.get<Blob>(this.AttachmentsApi.queries.attachment(id), {
      responseType: 'blob',
    });
  }
}
