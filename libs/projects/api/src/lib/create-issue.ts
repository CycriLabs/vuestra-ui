import { IssuePriority } from './issue-priority';
import { IssueType } from './issue-type';

export interface CreateIssueDto {
  title: string;
  type: IssueType;
  priority: IssuePriority;
  description?: string;
  startDate?: string;
  dueDate?: string;
  /**
   * Estimation in minutes for working on the issue.
   */
  estimation?: number;
  milestoneId?: string;
  assignee?: string;
  parentId?: string;
  /** Sprint to plan the issue in; unset for the backlog. */
  sprintId?: string;
}
