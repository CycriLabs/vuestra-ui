export enum CommentStatus {
  ARCHIVED,
  DRAFT,
  PUBLISHED,
}

export interface RelatedEntityDto {
  id: string;
  businessType: string;
  businessIdentifier: string;
}

export interface CommentDto {
  id: string;
  businessType: string;
  businessIdentifier: string;
  status: CommentStatus;
  content: string;
  relatedEntities?: RelatedEntityDto[];
  creator: string;
  created: string;
  updated: string;
}
