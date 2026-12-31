import { AgentSessionDto } from '@vuestra/agent-sessions/api';

/** A session with the required fields only. */
export const SESSION: AgentSessionDto = {
  id: 's1',
  externalId: 'run-1',
  tool: 'demo-agent',
  title: 'Add a login page',
  startTime: '2026-11-02T09:00:00Z',
  status: 'RUNNING',
  links: [],
  ownerType: 'PERSON',
  ownerId: 'p1',
  visibility: 'PRIVATE',
  myPermission: 'READ',
};

export function listOf<T>(data: T[], totalCount = data.length) {
  return {
    data,
    meta: { count: data.length, filterCount: totalCount, totalCount },
  };
}
