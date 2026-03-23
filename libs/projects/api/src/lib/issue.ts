import { IssuePriority } from './issue-priority';
import { IssueType } from './issue-type';
import { MilestoneDto } from './milestone';
import { ProjectDto } from './projects-api';
import { WorkflowStateDto } from './workflows-api';

export interface IssueDto {
  id: string;
  businessId: string;
  title: string;
  type: IssueType;
  priority: IssuePriority;
  workflowStateId?: string;
  workflowState?: WorkflowStateDto;
  project: ProjectDto;
  description?: string;
  startDate?: string;
  dueDate?: string;
  /**
   * Estimation in minutes for working on the issue.
   */
  estimation?: number;
  assignee?: string;
  milestone?: MilestoneDto;
  parentId?: string;
  creator: string;
  created: string;
  updated: string;
}
