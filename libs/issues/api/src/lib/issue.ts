import { ProjectDto } from '@eam-js/projects/api';
import { UserDto } from '@eam-js/users/api';

export interface IssueDto {
  id: number;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  project?: ProjectDto;
  creator?: UserDto;
}
