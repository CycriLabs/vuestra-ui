import { computed, inject } from '@angular/core';
import {
  AGENT_SESSION_STATUSES,
  AgentSessionDto,
} from '@vuestra/agent-sessions/api';
import { AgentSessionsRepository } from '@vuestra/agent-sessions/data-access';
import { injectSessionStatusLabels } from '@vuestra/agent-sessions/shared';
import {
  dateRangeFilter,
  multiSelectFilter,
  searchFilter,
  valueFilter,
} from '@vuestra/components/filter-bar';
import { tableState, templateColumn } from '@vuestra/components/table';
import { injectQuery } from '@vuestra/core/http';
import { toSessionsRequest } from '../model/sessions-request';

const COLUMNS = 'agentSessions.columns';
const FILTERS = 'agentSessions.filters';

/** The filters, page, sort and columns of the list and its sessions. */
export class SessionsOverviewStore {
  private readonly repository = inject(AgentSessionsRepository);

  private readonly statusLabels = injectSessionStatusLabels();

  readonly table = tableState({
    id: 'agent-sessions.sessions',
    // the IDs of sortable columns are the sort fields of the API
    columns: [
      templateColumn<AgentSessionDto>('title', `${COLUMNS}.title`, {
        sortable: true,
        required: true,
      }),
      templateColumn<AgentSessionDto>('agentRole', `${COLUMNS}.role`, {
        sortable: true,
      }),
      templateColumn<AgentSessionDto>('repository', `${COLUMNS}.repository`, {
        sortable: true,
      }),
      templateColumn<AgentSessionDto>('branch', `${COLUMNS}.branch`, {
        sortable: true,
      }),
      templateColumn<AgentSessionDto>('links', `${COLUMNS}.links`),
      templateColumn<AgentSessionDto>('status', `${COLUMNS}.status`, {
        sortable: true,
      }),
      templateColumn<AgentSessionDto>('startTime', `${COLUMNS}.start`, {
        sortable: true,
      }),
      templateColumn<AgentSessionDto>('duration', `${COLUMNS}.duration`),
      // not sortable: the API cannot sort by the sum
      templateColumn<AgentSessionDto>('totalTokens', `${COLUMNS}.tokens`, {
        align: 'end',
      }),
    ],
    sort: { columnId: 'startTime', direction: 'desc' },
    filters: {
      search: searchFilter({
        label: `${FILTERS}.search`,
        placeholder: `${FILTERS}.searchPlaceholder`,
      }),
      repository: searchFilter({
        label: `${FILTERS}.repository`,
        placeholder: `${FILTERS}.repositoryPlaceholder`,
      }),
      branch: searchFilter({
        label: `${FILTERS}.branch`,
        placeholder: `${FILTERS}.branchPlaceholder`,
      }),
      status: multiSelectFilter({
        label: `${FILTERS}.status`,
        options: () =>
          AGENT_SESSION_STATUSES.map(value => ({
            value,
            label: this.statusLabels()[value] ?? value,
          })),
        values: AGENT_SESSION_STATUSES,
      }),
      period: dateRangeFilter({ label: `${FILTERS}.period` }),
      // the page shows the controls of these two itself
      role: multiSelectFilter({
        label: `${FILTERS}.role`,
        options: () => [],
        hidden: () => true,
      }),
      link: valueFilter(),
    },
  });
  readonly filters = this.table.filters;

  readonly sessionsQuery = injectQuery(() =>
    this.repository.sessions(
      toSessionsRequest(this.filters.value(), this.table.state())
    )
  );

  /**
   * The roles of the shown sessions, as suggestions: the API has no list of
   * the existing ones.
   */
  readonly knownRoles = computed(() =>
    [
      ...new Set(
        (this.sessionsQuery.data()?.data ?? []).flatMap(session =>
          session.agentRole ? [session.agentRole] : []
        )
      ),
    ].sort()
  );
}
