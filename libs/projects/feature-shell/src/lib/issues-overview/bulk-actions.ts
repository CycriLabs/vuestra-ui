import {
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
