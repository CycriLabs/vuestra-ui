/** A participant of a conversation, e.g. a person or an assistant. */
export interface ChatParticipant {
  id: string;
  name: string;
  /** Any CSS color; participants without one get a color of a default palette. */
  color?: string;
  /** URL of an avatar image; the initial of the name is shown otherwise. */
  image?: string;
  /** Icon shown as avatar instead of the initial, e.g. `smart_toy`. */
  icon?: string;
}

export interface ChatMessageDto {
  id: string;
  /** Id of the participant who wrote the message. */
  author: string;
  /** Markdown content of the message. */
  content: string;
  timestamp?: Date | string | number;
}
