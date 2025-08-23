import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AttachmentDto } from '@eam-js/attachments/api';
import { ProcessResponseDto } from '@eam-js/core/processes';
import {
  DocumentsApi,
  UploadDocumentProcessRequestDto,
} from '@eam-js/documents/api';
import { map, Observable } from 'rxjs';

export const DOCUMENTS_KEYS = {
  all: () => ['documents'],
};

@Injectable({ providedIn: 'root' })
export class DocumentsApiService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(DocumentsApi);

  upload(payload: UploadDocumentProcessRequestDto): Observable<AttachmentDto> {
    return this.http
      .post<
        ProcessResponseDto<AttachmentDto>
      >(this.api.commands.uploadDocument(), payload)
      .pipe(map(response => response.data));
  }
}
