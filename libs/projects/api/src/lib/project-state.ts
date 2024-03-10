export enum ProjectState {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  ARCHIVED = 'ARCHIVED',
  UNKNOWN = 'UNKNOWN',
}

export const ProjectStateNames = {
  [ProjectState.ACTIVE]: 'Active',
  [ProjectState.INACTIVE]: 'Inactive',
  [ProjectState.ARCHIVED]: 'Archived',
  [ProjectState.UNKNOWN]: 'Unknown',
};
