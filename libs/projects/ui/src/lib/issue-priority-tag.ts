import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { LabelComponent, LabelType } from '@eam-js/components/label';
import { translate } from '@eam-js/core/i18n';
import { IssuePriority, IssuePriorityMapping } from '@eam-js/projects/api';

const LABEL_TYPE_MAP: Record<IssuePriority, LabelType> = {
  URGENT: 'error',
  HIGH: 'warning',
  NORMAL: 'primary',
  LOW: 'secondary',
};

@Component({
  selector: 'issue-priority-tag',
  imports: [LabelComponent],
  template: ` <eamx-label [label]="label()" [type]="type()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssuePriorityTag {
  readonly priority = input.required<IssuePriority>();

  protected readonly label = computed(() =>
    translate(IssuePriorityMapping[this.priority()])
  );
  protected readonly type = computed(
    () => LABEL_TYPE_MAP[this.priority()] || 'default'
  );
}
