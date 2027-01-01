export interface BaseDto {
  creator: string;
  created: string;
  updated: string;
}

/**
 * Whether the issues in a workflow state are to do, in progress or done,
 * independently of the state's name. Sprints count issues in `DONE` states as
 * done.
 */
export type WorkflowStateCategory = 'TODO' | 'IN_PROGRESS' | 'DONE';

export const WorkflowStateCategoryMapping: Record<
  WorkflowStateCategory,
  string
> = {
  ['TODO']: 'workflowStateCategory.todo',
  ['IN_PROGRESS']: 'workflowStateCategory.inProgress',
  ['DONE']: 'workflowStateCategory.done',
};

export interface CreateWorkflowStateDto {
  name: string;
  description?: string;
  color?: string;
  position?: number;
  /** Defaults to `TODO`. */
  category?: WorkflowStateCategory;
}

export interface CreateWorkflowTransitionDto {
  name: string;
  fromStateName: string;
  toStateName: string;
  description?: string;
  color?: string;
}

export interface CreateWorkflowDto {
  name: string;
  description?: string;
  standard: boolean;
  states: CreateWorkflowStateDto[];
  transitions: CreateWorkflowTransitionDto[];
}

export interface CreateWorkflowPayloadDto {
  workflow: CreateWorkflowDto;
  projectSlug?: string;
}

export interface WorkflowStateDto extends BaseDto {
  id: string;
  name: string;
  description?: string;
  /**
   * Color for visual representation. Accepts hex codes with '#' prefix (e.g., "#FF5733")
   * or standard CSS color names (e.g., "blue", "red").
   */
  color?: string;
  /**
   * Position for ordering in Kanban board columns.
   * Lower values appear first (leftmost).
   */
  position?: number;
  category: WorkflowStateCategory;
}

export interface WorkflowTransitionDto extends BaseDto {
  name: string;
  fromStateId: string;
  toStateId: string;
  description?: string;
  color?: string;
}

export interface WorkflowDto extends BaseDto {
  id: string;
  name: string;
  description?: string;
  standard: boolean;
  /**
   * Whether the user can attach the workflow to a project they can change. The
   * response of creating a workflow leaves it out.
   */
  attachable?: boolean;
  states: WorkflowStateDto[];
  transitions: WorkflowTransitionDto[];
}

export interface UpdateWorkflowDto {
  name?: string;
  description?: string;
  standard?: boolean;
  states?: CreateWorkflowStateDto[];
  transitions?: CreateWorkflowTransitionDto[];
}

export class WorkflowsApi {
  static readonly QUERY_WORKFLOWS = '{api}/business/query/projects/workflows';
  static readonly QUERY_WORKFLOW =
    '{api}/business/query/projects/workflows/{id}';

  static readonly COMMAND_CREATE_WORKFLOW =
    '{api}/business/command/projects/workflows';
}
