import { IssuePriority } from './issue-priority';
import { IssueType } from './issue-type';

export interface UpdateIssueDto {
  title?: string;
  description?: string;
  type?: IssueType;
  priority?: IssuePriority;
  startDate?: string | null;
  dueDate?: string | null;
  /**
   * Estimation in minutes for working on the issue.
   */
  estimation?: number;
  milestoneId?: string | null;
  assignee?: string | null;
  parentId?: string | null;
  workflowStateId?: string;
  /**
   * Sprint to plan the issue in: unset keeps the sprint, `''` moves the issue
   * into the backlog.
   */
  sprintId?: string;
}
