import { IssuePriority } from './issue-priority';
import { IssueType } from './issue-type';
import { MilestoneDto } from './milestone';
import { ProjectDto } from './project';

export interface IssueDto {
  id: string;
  businessId: string;
  title: string;
  description: string;
  type: IssueType;
  priority: IssuePriority;
  startDate?: string;
  dueDate?: string;
  assignee?: string;
  milestone?: MilestoneDto;
  project: ProjectDto;
  creator: string;
  created: string;
  updated: string;
}
