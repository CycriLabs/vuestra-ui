import { CollectionRequestDto } from '@eam-js/backend/api';

export interface IssuesRequestParamDto extends CollectionRequestDto {
  parent?: string[];
  project?: string[];
}
