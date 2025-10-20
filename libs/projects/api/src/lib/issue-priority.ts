export type IssuePriority = 'URGENT' | 'HIGH' | 'NORMAL' | 'LOW';

export const IssuePriorityMapping: Record<IssuePriority, string> = {
  ['URGENT']: 'issuePriority.urgent',
  ['HIGH']: 'issuePriority.high',
  ['NORMAL']: 'issuePriority.normal',
  ['LOW']: 'issuePriority.low',
};
