import { IssuePriority } from './issue-priority';
import { IssueType } from './issue-type';

export interface CreateIssueDto {
  title: string;
  description: string;
  type: IssueType;
  priority: IssuePriority;
  milestoneId?: string;
}
