import { CollectionRequestDto } from '@eam-js/core/http';
import { ProjectState } from './project-state';
import { ProjectType } from './project-type';

export interface ProjectRequestParamDto extends CollectionRequestDto {
  title?: string;
  states?: ProjectState[];
  types?: ProjectType[];
}
