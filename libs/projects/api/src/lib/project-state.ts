export type ProjectState = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED' | 'UNKNOWN';

export const ProjectStateMapping: Record<ProjectState, string> = {
  ['ACTIVE']: 'projectState.active',
  ['INACTIVE']: 'projectState.inactive',
  ['ARCHIVED']: 'projectState.archived',
  ['UNKNOWN']: 'projectState.unknown',
};
