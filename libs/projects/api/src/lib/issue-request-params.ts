import { CollectionRequestDto } from '@vuestra/backend/api';
import { IssuePriority } from './issue-priority';
import { IssueType } from './issue-type';
import { WorkflowStateCategory } from './workflows-api';

export interface IssuesRequestParamDto extends CollectionRequestDto {
  parent?: string[];
  project?: string[];
  /** Issues in one of the workflow states (IDs). */
  state?: string[];
  /** Issues assigned to one of the persons (IDs). */
  assignee?: string[];
  type?: IssueType[];
  priority?: IssuePriority[];
  /** Issues planned in one of the sprints; combined with `backlog` as or. */
  sprint?: string[];
  /** If `true`, issues without sprint; combined with `sprint` as or. */
  backlog?: boolean;
  /** Issues in a workflow state of one of the categories. */
  category?: WorkflowStateCategory[];
  /** Issues whose title or key (e.g. `VUE-12`) contains the text. */
  search?: string;
}
