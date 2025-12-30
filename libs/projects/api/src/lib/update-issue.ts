import { IssuePriority } from './issue-priority';
import { IssueType } from './issue-type';

export interface UpdateIssueDto {
  title?: string;
  description?: string;
  type?: IssueType;
  priority?: IssuePriority;
  startDate?: string | null;
  dueDate?: string | null;
  milestoneId?: string | null;
  assignee?: string | null;
  parentId?: string | null;
}
