import { ProjectDto } from '@eam-js/projects/api';
import { IssuePriority } from './issue-priority';
import { IssueType } from './issue-type';

export interface IssueDto {
  businessId: string;
  title: string;
  description: string;
  type: IssueType;
  priority?: IssuePriority;
  startDate?: string;
  dueDate?: string;
  assignee?: string;
  project: ProjectDto;
  creator: string;
  created: string;
  updated: string;
}
