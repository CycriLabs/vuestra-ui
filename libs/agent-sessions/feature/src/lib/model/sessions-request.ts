import {
  AgentSessionsRequestParamDto,
  AgentSessionStatus,
} from '@vuestra/agent-sessions/api';
import { SortParameter } from '@vuestra/backend/api';
import { addDays, DateRange } from '@vuestra/components/date-picker';
import { TableState } from '@vuestra/components/table';

/** The values of the filters of the list. */
export interface SessionFilters {
  search: string;
  repository: string;
  branch: string;
  status: readonly AgentSessionStatus[];
  role: readonly string[];
  /** Local days, both included. */
  period: DateRange | null;
  link: string | null;
}

/** The request for the filters, page and sort; leaves out empty filters. */
export function toSessionsRequest(
  filters: SessionFilters,
  { pageIndex, pageSize, sort }: TableState
): AgentSessionsRequestParamDto {
  const { search, repository, branch, status, role, period, link } = filters;
  return {
    ...(search && { search }),
    ...(repository && { repository }),
    ...(branch && { branch }),
    ...(status.length > 0 && { status: [...status] }),
    ...(role.length > 0 && { agentRole: [...role] }),
    ...(period?.start && { startedFrom: period.start.toISOString() }),
    // the end is exclusive, so the last day ends with the start of the next
    ...(period?.end && { startedTo: addDays(period.end, 1).toISOString() }),
    ...(link && { link }),
    $top: pageSize,
    $skip: (pageIndex - 1) * pageSize,
    ...(sort && {
      $sort: [`${sort.columnId},${sort.direction}` as SortParameter],
    }),
  };
}
