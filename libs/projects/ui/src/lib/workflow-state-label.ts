import { Component, computed, input } from '@angular/core';
import { WorkflowStateCategory, WorkflowStateDto } from '@vuestra/projects/api';

const DOT_CLASS: Record<WorkflowStateCategory, string> = {
  TODO: 'bg-muted-foreground',
  IN_PROGRESS: 'bg-info',
  DONE: 'bg-success',
};

export type WorkflowStateLabelModel = Pick<
  WorkflowStateDto,
  'name' | 'category'
>;

/**
 * Name of a workflow state with a dot in the color of its category. Shows
 * `—` without a state.
 */
@Component({
  selector: 'workflow-state-label',
  template: `
    @if (state(); as state) {
      <span
        aria-hidden="true"
        class="size-2 shrink-0 rounded-full"
        [class]="dotClass()"
      ></span>
      <span>{{ state.name }}</span>
    } @else {
      <span class="text-muted-foreground">—</span>
    }
  `,
  host: { class: 'inline-flex items-center gap-2 whitespace-nowrap' },
})
export class WorkflowStateLabel {
  readonly state = input<WorkflowStateLabelModel | null | undefined>();

  protected readonly dotClass = computed(
    () => DOT_CLASS[this.state()?.category ?? 'TODO'] ?? DOT_CLASS.TODO
  );
}
