import { inject, Service } from '@angular/core';
import { RequestBuilder } from '@eam-js/core/http';
import {
  AccountingAiApi,
  ChatRequestDto,
  ChatResponseDto,
} from '@eam-js/finances/api';
import { Observable } from 'rxjs';

@Service()
export class AccountingAiApiService {
  private readonly rb = inject(RequestBuilder);

  chat(message: ChatRequestDto): Observable<ChatResponseDto> {
    return this.rb.post<ChatResponseDto, ChatRequestDto>(
      AccountingAiApi.COMMAND_ACCOUNTING_AI,
      { value: message }
    );
  }
}
