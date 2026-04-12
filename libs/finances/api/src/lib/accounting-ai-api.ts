export interface ChatRequestDto {
  userMessage: string;
  systemMessage: string;
}

export interface ChatResponseDto {
  response: string;
}

export class AccountingAiApi {
  static readonly COMMAND_ACCOUNTING_AI = '{api}/business/command/ai-nexus';
}
