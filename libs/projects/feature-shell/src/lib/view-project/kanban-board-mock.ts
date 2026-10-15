import { IssueDto, KanbanBoardDto, WorkflowDto } from '@eam-js/projects/api';

/** Issue as shown on a Kanban board. */
export type KanbanIssue = Pick<
  IssueDto,
  | 'id'
  | 'businessId'
  | 'title'
  | 'type'
  | 'priority'
  | 'estimation'
  | 'assignee'
> & { workflowStateId: string; swimlaneId?: string };

const base = {
  creator: 'mock',
  created: '2026-10-01T08:00:00Z',
  updated: '2026-10-01T08:00:00Z',
};

// Sample data until the boards are attached to the API (CycriLabs/eam-js#421).

export const MOCK_KANBAN_WORKFLOW: WorkflowDto = {
  ...base,
  id: 'mock-workflow',
  name: 'Development',
  standard: false,
  states: [
    { ...base, id: 'backlog', name: 'Backlog', color: '#94a3b8', position: 0 },
    { ...base, id: 'todo', name: 'To Do', color: '#3b82f6', position: 1 },
    {
      ...base,
      id: 'in-progress',
      name: 'In Progress',
      color: '#f59e0b',
      position: 2,
    },
    { ...base, id: 'review', name: 'Review', color: '#a855f7', position: 3 },
    { ...base, id: 'done', name: 'Done', color: '#22c55e', position: 4 },
  ],
  transitions: [],
};

export const MOCK_KANBAN_BOARDS: KanbanBoardDto[] = [
  {
    ...base,
    id: 'mock-team-board',
    name: 'Team Board',
    description: 'Planned and ongoing work, urgent issues and bugs first.',
    workflowId: MOCK_KANBAN_WORKFLOW.id,
    projectId: 'mock-project',
    visibleStateIds: ['todo', 'in-progress', 'review', 'done'],
    swimlanes: [
      {
        ...base,
        id: 'mock-urgent',
        name: 'Urgent',
        filterString: 'priority:URGENT',
        position: 0,
      },
      {
        ...base,
        id: 'mock-bugs',
        name: 'Bugs',
        filterString: 'type:BUG',
        position: 1,
      },
    ],
  },
  {
    ...base,
    id: 'mock-workflow-board',
    name: 'Whole Workflow',
    workflowId: MOCK_KANBAN_WORKFLOW.id,
    projectId: 'mock-project',
    visibleStateIds: null,
    swimlanes: [],
  },
];

/** Display names of the assignees, by username. */
export const MOCK_KANBAN_ASSIGNEES: Record<string, string> = {
  anna: 'Anna Schmidt',
  ben: 'Ben Weber',
  clara: 'Clara Fischer',
};

export const MOCK_KANBAN_ISSUES: KanbanIssue[] = [
  {
    id: 'mock-1',
    businessId: 'MOCK-1',
    title: 'Collect requirements for the Kanban boards',
    type: 'STORY',
    priority: 'NORMAL',
    workflowStateId: 'backlog',
  },
  {
    id: 'mock-2',
    businessId: 'MOCK-2',
    title: 'Show WIP limits on board columns',
    type: 'FEATURE',
    priority: 'LOW',
    estimation: 240,
    workflowStateId: 'backlog',
  },
  {
    id: 'mock-3',
    businessId: 'MOCK-3',
    title: 'Login fails after the session expired',
    type: 'BUG',
    priority: 'URGENT',
    estimation: 120,
    assignee: 'anna',
    workflowStateId: 'in-progress',
    swimlaneId: 'mock-urgent',
  },
  {
    id: 'mock-4',
    businessId: 'MOCK-4',
    title: 'Add a board selector to the project view',
    type: 'FEATURE',
    priority: 'HIGH',
    estimation: 180,
    assignee: 'ben',
    workflowStateId: 'todo',
  },
  {
    id: 'mock-5',
    businessId: 'MOCK-5',
    title: 'Issue cards overflow on narrow columns',
    type: 'BUG',
    priority: 'NORMAL',
    estimation: 60,
    workflowStateId: 'todo',
    swimlaneId: 'mock-bugs',
  },
  {
    id: 'mock-6',
    businessId: 'MOCK-6',
    title: 'Render swimlanes as board rows',
    type: 'FEATURE',
    priority: 'NORMAL',
    estimation: 300,
    assignee: 'clara',
    workflowStateId: 'in-progress',
  },
  {
    id: 'mock-7',
    businessId: 'MOCK-7',
    title: 'Translate the board view',
    type: 'FEATURE',
    priority: 'LOW',
    estimation: 30,
    assignee: 'ben',
    workflowStateId: 'review',
  },
  {
    id: 'mock-8',
    businessId: 'MOCK-8',
    title: 'Production export times out',
    type: 'BUG',
    priority: 'URGENT',
    assignee: 'clara',
    workflowStateId: 'review',
    swimlaneId: 'mock-urgent',
  },
  {
    id: 'mock-9',
    businessId: 'MOCK-9',
    title: 'Board columns follow the workflow order',
    type: 'STORY',
    priority: 'HIGH',
    estimation: 90,
    assignee: 'anna',
    workflowStateId: 'done',
  },
  {
    id: 'mock-10',
    businessId: 'MOCK-10',
    title: 'Wrong column count after filtering',
    type: 'BUG',
    priority: 'HIGH',
    estimation: 45,
    assignee: 'anna',
    workflowStateId: 'done',
    swimlaneId: 'mock-bugs',
  },
  {
    id: 'mock-11',
    businessId: 'MOCK-11',
    title: 'Kanban boards',
    type: 'EPIC',
    priority: 'NORMAL',
    assignee: 'ben',
    workflowStateId: 'in-progress',
  },
];
