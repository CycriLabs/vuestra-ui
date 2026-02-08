import { CollectionRequestDto } from '@eam-js/core/http';

export interface IssuesRequestParamDto extends CollectionRequestDto {
  parent?: string[];
  project?: string[];
}
