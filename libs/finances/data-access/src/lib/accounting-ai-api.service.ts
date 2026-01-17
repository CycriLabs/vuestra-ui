import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  AccountingAiApi,
  ChatRequestDto,
  ChatResponseDto,
} from '@eam-js/finances/api';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AccountingAiApiService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(AccountingAiApi);

  chat(message: ChatRequestDto): Observable<ChatResponseDto> {
    return this.http.post<ChatResponseDto>(this.api.commands.chat(), message);
  }
}
