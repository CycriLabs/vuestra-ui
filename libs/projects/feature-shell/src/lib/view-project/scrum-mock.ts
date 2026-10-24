import { SprintDto, WorkflowDto } from '@eam-js/projects/api';
import { ScrumIssue } from './scrum-layout';

const base = {
  creator: 'mock',
  created: '2026-10-01T08:00:00Z',
  updated: '2026-10-01T08:00:00Z',
  projectId: 'mock-project',
};

// Sample data until the Scrum views are attached to the API
// (CycriLabs/eam-js#426).

export const MOCK_SPRINTS: SprintDto[] = [
  {
    ...base,
    id: 'mock-sprint-11',
    name: 'Sprint 11',
    goal: 'Release the issue cards',
    startDate: '2026-10-05',
    endDate: '2026-10-16',
    state: 'COMPLETED',
  },
  {
    ...base,
    id: 'mock-sprint-12',
    name: 'Sprint 12',
    goal: 'Plan work in sprints',
    startDate: '2026-10-19',
    endDate: '2026-10-30',
    state: 'ACTIVE',
  },
  {
    ...base,
    id: 'mock-sprint-13',
    name: 'Sprint 13',
    goal: 'Sprint reports',
    startDate: '2026-11-02',
    endDate: '2026-11-13',
    state: 'PLANNED',
  },
  {
    ...base,
    id: 'mock-sprint-14',
    name: 'Sprint 14',
    state: 'PLANNED',
  },
];

const issue = (
  number: number,
  title: string,
  details: Partial<ScrumIssue> = {}
): ScrumIssue => ({
  id: `mock-issue-${number}`,
  businessId: `MOCK-${number}`,
  title,
  type: 'STORY',
  priority: 'NORMAL',
  rank: `c00${number.toString(36)}`,
  workflowStateId: 'todo',
  ...details,
});

/** Issues in rank order. */
export const MOCK_SCRUM_ISSUES: ScrumIssue[] = [
  issue(1, 'Add sprints to projects', {
    sprintId: 'mock-sprint-12',
    estimation: 480,
    assignee: 'alice',
    workflowStateId: 'done',
  }),
  issue(2, 'Rank issues in the backlog', {
    sprintId: 'mock-sprint-12',
    estimation: 240,
    assignee: 'bob',
    workflowStateId: 'in-progress',
  }),
  issue(3, 'Sprint board shows the active sprint', {
    sprintId: 'mock-sprint-12',
    estimation: 360,
    assignee: 'alice',
    workflowStateId: 'review',
    priority: 'HIGH',
  }),
  issue(4, 'Completing a sprint loses the goal', {
    sprintId: 'mock-sprint-12',
    estimation: 90,
    type: 'BUG',
    priority: 'URGENT',
  }),
  issue(5, 'Burndown chart', {
    sprintId: 'mock-sprint-13',
    estimation: 600,
    type: 'FEATURE',
  }),
  issue(6, 'Velocity of the last sprints', {
    sprintId: 'mock-sprint-13',
    estimation: 300,
    assignee: 'bob',
  }),
  issue(7, 'Sprint review notes', { type: 'FEATURE', estimation: 120 }),
  issue(8, 'Dragging a card scrolls the page', {
    type: 'BUG',
    priority: 'HIGH',
    estimation: 60,
  }),
  issue(9, 'Retrospective board', { type: 'EPIC' }),
];

export const MOCK_SCRUM_ASSIGNEES: Record<string, string> = {
  alice: 'Alice Wagner',
  bob: 'Bob Becker',
};

const workflowBase = {
  creator: 'mock',
  created: '2026-10-01T08:00:00Z',
  updated: '2026-10-01T08:00:00Z',
};

const transition = (fromStateId: string, toStateId: string) => ({
  ...workflowBase,
  name: `${fromStateId} → ${toStateId}`,
  fromStateId,
  toStateId,
});

export const MOCK_SCRUM_WORKFLOW: WorkflowDto = {
  ...workflowBase,
  id: 'mock-workflow',
  name: 'Development',
  standard: false,
  states: [
    {
      ...workflowBase,
      id: 'todo',
      name: 'To Do',
      color: '#3b82f6',
      position: 0,
      category: 'TODO',
    },
    {
      ...workflowBase,
      id: 'in-progress',
      name: 'In Progress',
      color: '#f59e0b',
      position: 1,
      category: 'IN_PROGRESS',
    },
    {
      ...workflowBase,
      id: 'review',
      name: 'Review',
      color: '#a855f7',
      position: 2,
      category: 'IN_PROGRESS',
    },
    {
      ...workflowBase,
      id: 'done',
      name: 'Done',
      color: '#22c55e',
      position: 3,
      category: 'DONE',
    },
  ],
  transitions: [
    transition('todo', 'in-progress'),
    transition('in-progress', 'todo'),
    transition('in-progress', 'review'),
    transition('review', 'in-progress'),
    transition('review', 'done'),
  ],
};
