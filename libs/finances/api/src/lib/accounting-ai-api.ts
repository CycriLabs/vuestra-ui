import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

export interface ChatRequestDto {
  userMessage: string;
  systemMessage: string;
}

export interface ChatResponseDto {
  response: string;
}

@Injectable({ providedIn: 'root' })
export class AccountingAiApi extends ApiUrlBuilder {
  static readonly context = 'ai-nexus';

  constructor() {
    super(AccountingAiApi.context);
  }

  get commands() {
    return {
      base: () => this.command(),
      chat: () => this.command().build(),
    };
  }
}
