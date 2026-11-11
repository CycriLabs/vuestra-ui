import { WorkflowDto, WorkflowStateDto } from '@vuestra/projects/api';

/** A state of a workflow with what the states table shows. */
export interface WorkflowStateRow {
  readonly state: WorkflowStateDto;
  /** Whether new issues start in the state. */
  readonly initial: boolean;
  /** Names of the states the outgoing transitions lead to. */
  readonly targets: readonly string[];
}

/** The states in board order, i.e. by position. */
export function statesInOrder(
  workflow: Pick<WorkflowDto, 'states'>
): WorkflowStateDto[] {
  return [...workflow.states].sort(
    (a, b) =>
      (a.position ?? Number.MAX_SAFE_INTEGER) -
      (b.position ?? Number.MAX_SAFE_INTEGER)
  );
}

/** The state new issues start in: the one with the lowest position. */
export function initialStateId(
  workflow: Pick<WorkflowDto, 'states'>
): string | undefined {
  return statesInOrder(workflow)[0]?.id;
}

/**
 * Whether a state of the workflow is in the category Done; without one,
 * sprint progress and the backlog treat every issue as open.
 */
export function hasDoneState(workflow: Pick<WorkflowDto, 'states'>): boolean {
  return workflow.states.some(state => state.category === 'DONE');
}

/** The rows of the states table, in board order. */
export function workflowStateRows(
  workflow: Pick<WorkflowDto, 'states' | 'transitions'>
): WorkflowStateRow[] {
  const names = new Map(workflow.states.map(state => [state.id, state.name]));
  const initial = initialStateId(workflow);
  return statesInOrder(workflow).map(state => ({
    state,
    initial: state.id === initial,
    targets: workflow.transitions
      .filter(transition => transition.fromStateId === state.id)
      .flatMap(transition => names.get(transition.toStateId) ?? []),
  }));
}
