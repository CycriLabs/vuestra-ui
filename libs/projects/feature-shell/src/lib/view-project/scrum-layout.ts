import { IssueDto, RankIssueDto, SprintDto } from '@vuestra/projects/api';

/** Issue as shown in the backlog and on the sprint board. */
export type ScrumIssue = Pick<
  IssueDto,
  | 'id'
  | 'businessId'
  | 'title'
  | 'type'
  | 'priority'
  | 'estimation'
  | 'assignee'
  | 'sprintId'
  | 'rank'
  | 'workflowStateId'
>;

/** A sprint, or the backlog, with its issues in rank order. */
export interface BacklogSection {
  /** ID of the sprint, `null` for the backlog. */
  readonly id: string | null;
  readonly sprint: SprintDto | null;
  readonly issues: readonly ScrumIssue[];
  /** Sum of the estimations of the issues in minutes. */
  readonly estimation: number;
}

/** Move of an issue within or between the sections of the backlog. */
export interface BacklogMove {
  readonly issue: ScrumIssue;
  /** Sprint the issue was in, `null` for the backlog. */
  readonly from: string | null;
  /** Sprint the issue was moved into, `null` for the backlog. */
  readonly to: string | null;
  /** New neighbor of the issue; `null` if the target section was empty. */
  readonly rank: RankIssueDto | null;
}

/**
 * Orders issues by rank. Ranks are compared by character codes, as the backend
 * orders them, not by locale.
 */
export function sortByRank<T extends Pick<ScrumIssue, 'rank'>>(
  issues: readonly T[]
): T[] {
  return [...issues].sort((a, b) =>
    a.rank < b.rank ? -1 : a.rank > b.rank ? 1 : 0
  );
}

/** Sum of the estimations of the issues in minutes. */
export function sumEstimation(
  issues: readonly Pick<ScrumIssue, 'estimation'>[]
): number {
  return issues.reduce((sum, issue) => sum + (issue.estimation ?? 0), 0);
}

/**
 * Sections of the backlog view: the active sprint, the planned sprints in the
 * given order and the backlog. Issues keep the given order; issues of other
 * sprints, e.g. completed ones, are left out.
 */
export function backlogSections(
  sprints: readonly SprintDto[],
  issues: readonly ScrumIssue[]
): BacklogSection[] {
  const shown = [
    ...sprints.filter(sprint => sprint.state === 'ACTIVE'),
    ...sprints.filter(sprint => sprint.state === 'PLANNED'),
  ];
  const section = (sprint: SprintDto | null): BacklogSection => {
    const id = sprint?.id ?? null;
    const sectionIssues = issues.filter(
      issue => (issue.sprintId ?? null) === id
    );
    return {
      id,
      sprint,
      issues: sectionIssues,
      estimation: sumEstimation(sectionIssues),
    };
  };
  return [...shown.map(section), section(null)];
}

/**
 * The neighbor to rank an issue relative to when it's dropped at `index` into
 * a section: the issue it's placed before, or the last issue if it's placed at
 * the end. `null` if the section has no other issues.
 *
 * @param issues the other issues of the target section, in order
 */
export function rankRelativeTo(
  issues: readonly Pick<ScrumIssue, 'businessId'>[],
  index: number
): RankIssueDto | null {
  const next = issues[index];
  if (next) {
    return { before: next.businessId };
  }
  const previous = issues[issues.length - 1];
  return previous ? { after: previous.businessId } : null;
}

/**
 * Applies a move to issues in rank order, e.g. to show it before it's saved:
 * the issue gets its new sprint and is placed before or after its new
 * neighbor. Without neighbor, it keeps its place among all issues.
 */
export function applyBacklogMove(
  issues: readonly ScrumIssue[],
  move: BacklogMove
): ScrumIssue[] {
  const moved: ScrumIssue = { ...move.issue, sprintId: move.to ?? undefined };
  const others = issues.filter(issue => issue.id !== move.issue.id);
  const rank = move.rank;
  if (!rank) {
    return issues.map(issue => (issue.id === moved.id ? moved : issue));
  }

  const neighbor = 'before' in rank ? rank.before : rank.after;
  const index = others.findIndex(issue => issue.businessId === neighbor);
  if (index < 0) {
    return [...others, moved];
  }
  const at = 'before' in rank ? index : index + 1;
  return [...others.slice(0, at), moved, ...others.slice(at)];
}

/**
 * Parses a date without time (`yyyy-MM-dd`) as local date, so that it's shown
 * as the same day in every time zone.
 */
export function parseLocalDate(date: string): Date {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** Estimation sums (minutes) of a sprint's issues. */
export interface SprintProgress {
  /** All issues of the sprint. */
  readonly committed: number;
  /** Issues in a workflow state of the `DONE` category. */
  readonly done: number;
}

/**
 * Committed and done estimation of a sprint's issues.
 *
 * @param doneStateIds IDs of the workflow states of the `DONE` category
 */
export function sprintProgress(
  issues: readonly ScrumIssue[],
  doneStateIds: ReadonlySet<string>
): SprintProgress {
  return {
    committed: sumEstimation(issues),
    done: sumEstimation(
      issues.filter(
        issue =>
          !!issue.workflowStateId && doneStateIds.has(issue.workflowStateId)
      )
    ),
  };
}

/**
 * Days left in a sprint, including today: 1 on its last day, 0 or less once
 * it's over.
 */
export function remainingDays(
  sprint: Pick<SprintDto, 'endDate'>,
  today: Date
): number | null {
  if (!sprint.endDate) {
    return null;
  }
  const end = parseLocalDate(sprint.endDate);
  const start = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  const days = Math.round((end.getTime() - start.getTime()) / 86_400_000);
  return days + 1;
}

/** Filter of the sprint board; an empty list doesn't filter. */
export interface ScrumIssueFilter {
  readonly assignees: readonly string[];
  readonly types: readonly ScrumIssue['type'][];
  /** Text matched against the title and the business ID, ignoring case. */
  readonly query?: string;
}

/** The issues matching all parts of the filter; empty parts match all. */
export function filterIssues<
  T extends Pick<ScrumIssue, 'title' | 'businessId' | 'assignee' | 'type'>,
>(issues: readonly T[], filter: ScrumIssueFilter): T[] {
  const query = filter.query?.trim().toLowerCase() ?? '';
  return issues.filter(
    issue =>
      (filter.assignees.length === 0 ||
        (!!issue.assignee && filter.assignees.includes(issue.assignee))) &&
      (filter.types.length === 0 || filter.types.includes(issue.type)) &&
      (!query ||
        issue.title.toLowerCase().includes(query) ||
        issue.businessId.toLowerCase().includes(query))
  );
}
