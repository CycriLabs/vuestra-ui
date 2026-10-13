import { CollectionRequestDto } from '@eam-js/backend/api';

export interface CommentRequestParamDto extends CollectionRequestDto {
  businessType?: string;
  businessIdentifier?: string;
  relatedEntityBusinessType?: string;
  relatedEntityBusinessIdentifier?: string;
}

export class CommentsApi {
  static readonly QUERY_COMMENTS = '{api}/business/query/comments';
}
