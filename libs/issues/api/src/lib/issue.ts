import { ProjectDto } from '@eam-js/projects/api';
import { UserDto } from '@eam-js/users/api';
import { IssuePriority } from './issue-priority';
import { IssueType } from './issue-type';

export interface IssueDto {
  id: number;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  type: IssueType;
  priority?: IssuePriority;
  startDate?: string;
  dueDate?: string;
  project?: ProjectDto;
  creator?: UserDto;
  assignee?: UserDto;
}
