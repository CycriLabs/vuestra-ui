import { CollectionRequestDto } from '@vuestra/backend/api';
import { WorkflowStateCategory } from './workflows-api';

export interface IssuesRequestParamDto extends CollectionRequestDto {
  parent?: string[];
  project?: string[];
  /** Issues planned in one of the sprints; combined with `backlog` as or. */
  sprint?: string[];
  /** If `true`, issues without sprint; combined with `sprint` as or. */
  backlog?: boolean;
  /** Issues in a workflow state of one of the categories. */
  category?: WorkflowStateCategory[];
}
