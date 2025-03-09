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

  read(
    params: HttpParams,
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<AttachmentDto>> {
    return this.#http.get<CollectionDto<AttachmentDto>>(
      AttachmentsApi.query.base(),
      {
        params,
        collectionParams,
      }
    );
  }

  download(id: string): Observable<Blob> {
    return this.#http.get<Blob>(AttachmentsApi.query.attachment(id), {
      responseType: 'blob',
    });
  }
}
