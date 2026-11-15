import {
  filterState,
  FilterValues,
  multiSelectFilter,
  searchFilter,
} from '@vuestra/components/filter-bar';
import { FilterOption } from '@vuestra/components/filter-chip';
import { translate } from '@vuestra/core/i18n';
import { IssueType, IssueTypeMapping } from '@vuestra/projects/api';
import { ScrumIssueFilter } from './scrum-layout';

const I18N = 'projects.board';

/**
 * The filters of a board, kept in the URL: a card search and the assignees
 * and types of the cards. They filter the cards in the browser. Call in an
 * injection context.
 *
 * @param assignees the people that can be picked, e.g. those of the cards
 */
export function boardFilters(assignees: () => readonly FilterOption<string>[]) {
  const types = (Object.entries(IssueTypeMapping) as [IssueType, string][]).map(
    ([value, label]) => ({ value, label: translate(label) })
  );
  return filterState({
    search: searchFilter({ label: `${I18N}.filterCards` }),
    assignee: multiSelectFilter({
      label: `${I18N}.assignee`,
      options: assignees,
    }),
    type: multiSelectFilter({
      label: `${I18N}.type`,
      options: () => types,
      values: types.map(type => type.value),
    }),
  });
}

export type BoardFilters = ReturnType<typeof boardFilters>;

/** The filter of {@link filterIssues} for the values of the board filters. */
export function issueFilter(
  value: FilterValues<BoardFilters['definitions']>
): ScrumIssueFilter {
  return {
    assignees: value.assignee,
    types: value.type,
    query: value.search,
  };
}

/**
 * The assignees of the given issues as options, sorted by name; unknown names
 * fall back to the ID.
 */
export function assigneeOptions(
  issues: readonly { assignee?: string | null }[],
  names: ReadonlyMap<string, string>
): FilterOption<string>[] {
  const ids = new Set(
    issues.flatMap(issue => (issue.assignee ? [issue.assignee] : []))
  );
  return [...ids]
    .map(id => ({ value: id, label: names.get(id) ?? id }))
    .sort((a, b) => a.label.localeCompare(b.label));
}
