import {
  BulkIssuesResultDto,
  IssueDto,
  ProjectDto,
  WorkflowDto,
  WorkflowStateDto,
} from '@vuestra/projects/api';

/** The project of all issues, or `null` if they belong to several. */
export function commonProject(issues: readonly IssueDto[]): ProjectDto | null {
  const project = issues[0]?.project;
  return project && issues.every(issue => issue.project?.id === project.id)
    ? project
    : null;
}

/** The projects of the issues, each once and always in the same order. */
export function projectSlugs(issues: readonly IssueDto[]): string[] {
  return [
    ...new Set(issues.map(issue => issue.project?.slug).filter(Boolean)),
  ].sort();
}

/**
 * States of the workflow every issue can be moved to: issues without state
 * and issues already in the state are fine, the others need a transition
 * from their state. States all issues are in already are left out.
 */
export function moveTargets(
  workflow: Pick<WorkflowDto, 'states' | 'transitions'> | null | undefined,
  issues: readonly Pick<IssueDto, 'workflowStateId'>[]
): WorkflowStateDto[] {
  if (!workflow || issues.length === 0) {
    return [];
  }

  const canMove = (from: string | undefined, to: string) =>
    !from ||
    from === to ||
    workflow.transitions.some(
      transition =>
        transition.fromStateId === from && transition.toStateId === to
    );

  return [...workflow.states]
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    .filter(
      state =>
        issues.some(issue => issue.workflowStateId !== state.id) &&
        issues.every(issue => canMove(issue.workflowStateId, state.id))
    );
}

/**
 * Issues the bulk change or deletion failed for, in selection order. Issues
 * that don't exist anymore (reported without business ID) are left out.
 */
export function failedIssues<T extends Pick<IssueDto, 'id'>>(
  issues: readonly T[],
  result: BulkIssuesResultDto
): T[] {
  const failed = new Set(
    result.failed
      .filter(failure => failure.businessId)
      .map(failure => failure.issueId)
  );
  return issues.filter(issue => failed.has(issue.id));
}

/** The issues, each replaced by its version in `fresh` if there is one. */
export function withFreshData<T extends Pick<IssueDto, 'id'>>(
  issues: readonly T[],
  fresh: readonly T[]
): T[] {
  const byId = new Map(fresh.map(issue => [issue.id, issue]));
  return issues.map(issue => byId.get(issue.id) ?? issue);
}

/**
 * Business IDs of the failed issues for a message, e.g. `A-1, A-2 +3`; at
 * most `max` are listed.
 */
export function failedIssueList(
  issues: readonly Pick<IssueDto, 'id' | 'businessId'>[],
  result: BulkIssuesResultDto,
  max = 5
): string {
  const businessIds = new Map(
    issues.map(issue => [issue.id, issue.businessId])
  );
  const keys = result.failed.map(
    failure =>
      businessIds.get(failure.issueId) ?? failure.businessId ?? failure.issueId
  );
  const listed = keys.slice(0, max).join(', ');
  return keys.length > max ? `${listed} +${keys.length - max}` : listed;
}
