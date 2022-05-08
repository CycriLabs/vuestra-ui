import { ProjectDto } from '@eam-js/projects/api';
import { UserDto } from '@eam-js/users/api';
import { IssueType } from './issue-type';

export interface IssueDto {
  id: number;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  type: IssueType;
  project?: ProjectDto;
  creator?: UserDto;
  assignee?: UserDto;
}
