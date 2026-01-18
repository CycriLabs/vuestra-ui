export type ChatType = 'USER' | 'ASSISTANT';

export interface ChatMessageDto {
  id: string;
  type: ChatType;
  user?: string;
  content: string;
}
