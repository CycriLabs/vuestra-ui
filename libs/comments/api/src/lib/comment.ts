export enum CommentStatus {
  ARCHIVED,
  DRAFT,
  PUBLISHED,
}

export interface CommentDto {
  id: string;
  businessType: string;
  businessIdentifier: string;
  status: CommentStatus;
  content: string;
  creator: string;
  created: string;
  updated: string;
}
