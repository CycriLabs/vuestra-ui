export enum IssuePriority {
  URGENT = 'URGENT',
  HIGH = 'HIGH',
  NORMAL = 'NORMAL',
  LOW = 'LOW',
}

export const IssuePriorityNames = {
  [IssuePriority.URGENT]: 'Urgent',
  [IssuePriority.HIGH]: 'High',
  [IssuePriority.NORMAL]: 'Normal',
  [IssuePriority.LOW]: 'Low',
};
