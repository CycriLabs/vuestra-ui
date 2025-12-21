import { IssuePriority } from './issue-priority';
import { IssueType } from './issue-type';

export interface UpdateIssueDto {
  title?: string;
  description?: string;
  type?: IssueType;
  priority?: IssuePriority;
  startDate?: string;
  dueDate?: string;
  assignee?: string;
  milestoneId?: string;
}
