export enum ProjectState {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  ARCHIVED = 'ARCHIVED',
}

export const ProjectStateNames = {
  [ProjectState.ACTIVE]: 'Active',
  [ProjectState.INACTIVE]: 'Inactive',
  [ProjectState.ARCHIVED]: 'Archived',
};
