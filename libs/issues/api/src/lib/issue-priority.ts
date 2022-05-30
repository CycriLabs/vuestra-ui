export enum IssuePriority {
  URGENT = '4',
  HIGH = '3',
  NORMAL = '2',
  LOW = '1',
}

export const IssuePriorityNames = {
  [IssuePriority.URGENT]: 'Urgent',
  [IssuePriority.HIGH]: 'High',
  [IssuePriority.NORMAL]: 'Normal',
  [IssuePriority.LOW]: 'Low',
};
