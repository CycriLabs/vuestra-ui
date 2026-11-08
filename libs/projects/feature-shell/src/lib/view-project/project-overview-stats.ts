import { IssueDto, MilestoneDto } from '@vuestra/projects/api';
import { isOverdue } from '@vuestra/projects/ui';

/** Number of open issues in a workflow state. */
export interface StateCount {
  readonly name: string;
  readonly count: number;
}

/** Open issues per workflow state, the largest groups first. */
export function countByState(
  issues: readonly Pick<IssueDto, 'workflowState'>[]
): StateCount[] {
  const counts = new Map<string, number>();
  for (const issue of issues) {
    const name = issue.workflowState?.name ?? '—';
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

/** Open issues whose due date has passed, the longest overdue first. */
export function overdueIssues<
  T extends Pick<IssueDto, 'dueDate' | 'workflowState'>,
>(issues: readonly T[], today: Date): T[] {
  return issues
    .filter(issue =>
      isOverdue(issue.dueDate, issue.workflowState?.category === 'DONE', today)
    )
    .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''));
}

/** The latest finished and the next open milestone. */
export function milestoneSummary(
  milestones: readonly Pick<
    MilestoneDto,
    'version' | 'closed' | 'dueDate' | 'updated'
  >[]
): { finished?: string; open?: string } {
  const finished = milestones
    .filter(milestone => milestone.closed)
    .sort((a, b) => b.updated.localeCompare(a.updated))[0];
  const open = milestones
    .filter(milestone => !milestone.closed)
    .sort((a, b) =>
      (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999')
    )[0];
  return { finished: finished?.version, open: open?.version };
}
