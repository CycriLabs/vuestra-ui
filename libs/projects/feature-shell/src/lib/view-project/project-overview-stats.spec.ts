import { IssueDto, MilestoneDto } from '@vuestra/projects/api';
import {
  countByState,
  milestoneSummary,
  overdueIssues,
} from './project-overview-stats';

function issue(
  state: string,
  dueDate?: string,
  category: 'TODO' | 'DONE' = 'TODO'
) {
  return {
    dueDate,
    workflowState: { name: state, category },
  } as Pick<IssueDto, 'dueDate' | 'workflowState'>;
}

describe('project overview stats', () => {
  const today = new Date(2026, 10, 9);

  it('counts open issues per state, largest first', () => {
    expect(
      countByState([issue('Ready'), issue('Backlog'), issue('Backlog')])
    ).toEqual([
      { name: 'Backlog', count: 2 },
      { name: 'Ready', count: 1 },
    ]);
  });

  it('lists overdue issues, the longest overdue first', () => {
    const late = issue('Backlog', '2026-11-01');
    const later = issue('Backlog', '2026-10-20');
    expect(
      overdueIssues(
        [
          late,
          issue('Backlog', '2026-11-20'),
          later,
          issue('Done', '2026-10-01', 'DONE'),
        ],
        today
      )
    ).toEqual([later, late]);
  });

  it('names the latest finished and next open milestone', () => {
    const milestone = (
      version: string,
      closed: boolean,
      updated: string,
      dueDate?: string
    ) => ({ version, closed, updated, dueDate }) as MilestoneDto;

    expect(
      milestoneSummary([
        milestone('1.1.0', true, '2026-10-01'),
        milestone('1.2.0', true, '2026-11-01'),
        milestone('2.0.0', false, '2026-11-02', '2027-01-01'),
        milestone('1.3.0', false, '2026-11-03', '2026-12-01'),
      ])
    ).toEqual({ finished: '1.2.0', open: '1.3.0' });
    expect(milestoneSummary([])).toEqual({});
  });
});
