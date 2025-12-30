import { IssuePriority } from './issue-priority';
import { IssueType } from './issue-type';

export interface CreateIssueDto {
  title: string;
  type: IssueType;
  priority: IssuePriority;
  description?: string;
  startDate?: string;
  dueDate?: string;
  milestoneId?: string;
  assignee?: string;
  parentId?: string;
}
