import { IssueDto } from '@vuestra/projects/api';
import { TableColumn, templateColumn } from '@vuestra/components/table';

const I18N = 'projects.secIssuesOverview';

/** Columns that can be shown or hidden, in table order. */
export type IssueColumnId =
  | 'state'
  | 'priority'
  | 'assignee'
  | 'dueDate'
  | 'project'
  | 'updated'
  | 'created'
  | 'startDate'
  | 'creator';

export const ISSUE_COLUMNS: Record<
  'businessId' | 'title' | IssueColumnId,
  TableColumn<IssueDto>
> = {
  businessId: templateColumn('businessId', `${I18N}.key`, { width: '8rem' }),
  title: templateColumn('title', `${I18N}.title`, { sortable: true }),
  state: templateColumn('state', `${I18N}.state`),
  priority: templateColumn('priority', `${I18N}.priority`, { sortable: true }),
  assignee: templateColumn('assignee', `${I18N}.assignee`),
  dueDate: templateColumn('dueDate', `${I18N}.dueDate`, { sortable: true }),
  project: templateColumn('project', `${I18N}.project`),
  updated: templateColumn('updated', `${I18N}.updated`, { sortable: true }),
  created: templateColumn('created', `${I18N}.created`, { sortable: true }),
  startDate: templateColumn('startDate', `${I18N}.startDate`, {
    sortable: true,
  }),
  creator: templateColumn('creator', `${I18N}.creator`),
};

export const OPTIONAL_ISSUE_COLUMNS: IssueColumnId[] = [
  'state',
  'priority',
  'assignee',
  'dueDate',
  'project',
  'updated',
  'created',
  'startDate',
  'creator',
];

/** Columns shown until the user picks others. */
export const DEFAULT_ISSUE_COLUMNS: readonly IssueColumnId[] = [
  'state',
  'priority',
  'assignee',
  'dueDate',
  'project',
  'updated',
];
