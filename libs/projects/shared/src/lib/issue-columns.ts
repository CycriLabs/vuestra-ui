import { FilterDefinitions } from '@vuestra/components/filter-bar';
import {
  NoFilters,
  TableColumn,
  tableState,
  TableStore,
  TableStoreConfig,
  templateColumn,
} from '@vuestra/components/table';
import { IssueDto } from '@vuestra/projects/api';

const I18N = 'projects.secIssuesOverview';

/** Id under which the chosen columns of issue tables are kept. */
export const ISSUE_TABLE_ID = 'projects.issues';

/**
 * The columns of issue tables in their default order. Key and title are
 * always shown; the user may show, hide and move the others.
 */
export const ISSUE_COLUMNS: readonly TableColumn<IssueDto>[] = [
  templateColumn('businessId', `${I18N}.key`, {
    width: '8rem',
    required: true,
  }),
  templateColumn('title', `${I18N}.title`, { sortable: true, required: true }),
  templateColumn('state', `${I18N}.state`),
  templateColumn('priority', `${I18N}.priority`, { sortable: true }),
  templateColumn('assignee', `${I18N}.assignee`),
  templateColumn('dueDate', `${I18N}.dueDate`, { sortable: true }),
  templateColumn('project', `${I18N}.project`),
  templateColumn('updated', `${I18N}.updated`, { sortable: true }),
  templateColumn('created', `${I18N}.created`, {
    sortable: true,
    hidden: true,
  }),
  templateColumn('startDate', `${I18N}.startDate`, {
    sortable: true,
    hidden: true,
  }),
  templateColumn('creator', `${I18N}.creator`, { hidden: true }),
];

/**
 * The state of an issue table with its columns: filters, page, sort and the
 * columns the user chose, shared by all issue tables. Call in an injection
 * context.
 */
export function issueTableState<const D extends FilterDefinitions = NoFilters>(
  config: Omit<TableStoreConfig<IssueDto, D>, 'id' | 'columns'> = {}
): TableStore<IssueDto, D> {
  return tableState<IssueDto, D>({
    ...config,
    id: ISSUE_TABLE_ID,
    columns: ISSUE_COLUMNS,
  });
}
