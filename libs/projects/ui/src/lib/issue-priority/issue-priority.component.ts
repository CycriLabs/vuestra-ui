import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { LabelComponent } from '@eam-js/components/label';
import { LabelType } from '@eam-js/components/label/label.component';
import { IssuePriority, IssuePriorityMapping } from '@eam-js/projects/api';

const LABEL_TYPE_MAP: Record<IssuePriority, LabelType> = {
  URGENT: 'error',
  HIGH: 'warn',
  NORMAL: 'primary',
  LOW: 'accent',
};

@Component({
  selector: 'issue-priority',
  imports: [LabelComponent],
  template: ` <eamx-label [label]="label()" [type]="type()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssuePriorityComponent {
  readonly priority = input.required<IssuePriority>();

  protected readonly label = computed(
    () => IssuePriorityMapping[this.priority()] || 'Normal'
  );
  protected readonly type = computed(
    () => LABEL_TYPE_MAP[this.priority()] || 'default'
  );
}
