import { MilestoneDto } from '@vuestra/projects/api';
import { countIssuesByMilestone, filterMilestones } from './project-milestones';

const milestone = (id: string, closed: boolean): MilestoneDto => ({
  id,
  version: id,
  closed,
  creator: 'alice',
  created: '2026-10-01T08:00:00Z',
  updated: '2026-10-01T08:00:00Z',
});

describe('filterMilestones', () => {
  const milestones = [milestone('1.0', true), milestone('2.0', false)];
  const ids = (filtered: MilestoneDto[]) => filtered.map(m => m.id);

  it('keeps all milestones for all', () => {
    expect(ids(filterMilestones(milestones, 'all'))).toEqual(['1.0', '2.0']);
  });

  it('keeps the open or finished milestones', () => {
    expect(ids(filterMilestones(milestones, 'open'))).toEqual(['2.0']);
    expect(ids(filterMilestones(milestones, 'finished'))).toEqual(['1.0']);
  });
});

describe('countIssuesByMilestone', () => {
  it('counts the issues per milestone and skips issues without one', () => {
    const counts = countIssuesByMilestone([
      { milestone: { id: 'm-1' } },
      { milestone: { id: 'm-1' } },
      { milestone: { id: 'm-2' } },
      { milestone: null },
      {},
    ]);

    expect([...counts]).toEqual([
      ['m-1', 2],
      ['m-2', 1],
    ]);
  });
});
