import { Component, computed, input } from '@angular/core';
import { BatchExecutionStatus } from '@vuestra/batches/api';
import { Tag, TagVariant } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';

const STATUS_TAGS: Record<
  BatchExecutionStatus,
  { variant: TagVariant; icon: string }
> = {
  STARTING: { variant: 'info', icon: 'schedule' },
  STARTED: { variant: 'info', icon: 'progress_activity' },
  STOPPING: { variant: 'warning', icon: 'pause_circle' },
  STOPPED: { variant: 'warning', icon: 'stop_circle' },
  FAILED: { variant: 'error', icon: 'error' },
  COMPLETED: { variant: 'success', icon: 'check_circle' },
  ABANDONED: { variant: 'default', icon: 'block' },
};

/** Exit status of a completed execution with failed business objects. */
const COMPLETED_WITH_FAILURES = 'COMPLETED_WITH_FAILURES';

/**
 * The status of a batch execution or step as a coloured tag. A completed
 * execution whose exit status reports failures is shown as a warning.
 */
@Component({
  selector: 'batch-status-tag',
  imports: [Tag, TranslocoDirective],
  template: `
    <vx-tag
      *transloco="let t; prefix: 'batches.statuses'"
      [prependIcon]="tag().icon"
      [variant]="tag().variant"
    >
      {{ t(tag().label) }}
    </vx-tag>
  `,
  host: { class: 'inline-flex' },
})
export class BatchStatusTag {
  readonly status = input.required<BatchExecutionStatus>();
  readonly exitStatus = input<string | null | undefined>(null);

  protected readonly tag = computed(() => {
    const status = this.status();
    if (
      status === 'COMPLETED' &&
      this.exitStatus() === COMPLETED_WITH_FAILURES
    ) {
      return {
        variant: 'warning' as TagVariant,
        icon: 'warning',
        label: COMPLETED_WITH_FAILURES,
      };
    }
    return { ...STATUS_TAGS[status], label: status };
  });
}
