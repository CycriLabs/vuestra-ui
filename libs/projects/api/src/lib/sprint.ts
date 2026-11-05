import { CollectionRequestDto } from '@vuestra/backend/api';
import { BaseDto } from './workflows-api';

/**
 * Sprints are planned, then started (active) and finally completed. A project
 * has at most one active sprint.
 */
export type SprintState = 'PLANNED' | 'ACTIVE' | 'COMPLETED';

export const SprintStateMapping: Record<SprintState, string> = {
  ['PLANNED']: 'sprintState.planned',
  ['ACTIVE']: 'sprintState.active',
  ['COMPLETED']: 'sprintState.completed',
};

export interface SprintDto extends BaseDto {
  id: string;
  name: string;
  goal?: string;
  /** First day (`yyyy-MM-dd`); may be unset while the sprint is planned. */
  startDate?: string;
  /** Last day (`yyyy-MM-dd`); may be unset while the sprint is planned. */
  endDate?: string;
  state: SprintState;
  projectId: string;
}

/**
 * New sprints are planned. The end date must not be before the start date.
 */
export interface CreateSprintDto {
  name: string;
  goal?: string;
  startDate?: string;
  endDate?: string;
}

/**
 * Changes of a planned or active sprint: unset fields are kept, a blank goal
 * removes the goal.
 */
export interface UpdateSprintDto {
  name?: string;
  goal?: string;
  startDate?: string;
  endDate?: string;
}

/**
 * Starts a planned sprint; an unset goal is kept, a blank goal removed.
 */
export interface StartSprintDto {
  startDate: string;
  endDate: string;
  goal?: string;
}

/**
 * Completes the active sprint: its unfinished issues, i.e. those not in a
 * `DONE` workflow state, are moved into the target sprint, or into the backlog
 * without target.
 */
export interface CompleteSprintDto {
  /** A planned sprint of the project; unset for the backlog. */
  targetSprintId?: string;
}

/**
 * The done issues stayed in the completed sprint, the unfinished ones were
 * moved. Estimations are sums in minutes.
 */
export interface SprintCompletionDto {
  sprint: SprintDto;
  doneIssues: number;
  doneEstimation: number;
  movedIssues: number;
  movedEstimation: number;
  /** Unset if the unfinished issues were moved into the backlog. */
  targetSprintId?: string;
}

export interface SprintsRequestParamDto extends CollectionRequestDto {
  state?: SprintState[];
}

export class ProjectSprintsApi {
  static readonly QUERY_SPRINTS =
    '{api}/business/query/projects/{projectSlug}/sprints';
  static readonly QUERY_SPRINT =
    '{api}/business/query/projects/{projectSlug}/sprints/{id}';

  static readonly COMMAND_SPRINTS =
    '{api}/business/command/projects/{projectSlug}/sprints';
  static readonly COMMAND_SPRINT =
    '{api}/business/command/projects/{projectSlug}/sprints/{id}';
  static readonly COMMAND_START_SPRINT =
    '{api}/business/command/projects/{projectSlug}/sprints/{id}/start';
  static readonly COMMAND_COMPLETE_SPRINT =
    '{api}/business/command/projects/{projectSlug}/sprints/{id}/complete';
}
