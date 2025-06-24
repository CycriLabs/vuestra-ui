import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { LabelComponent } from '@eam-js/components/label';
import { LabelType } from '@eam-js/components/label/label.component';
import { IssuePriority, IssuePriorityNames } from '@eam-js/projects/api';

const LABEL_TYPE_MAP: Record<IssuePriority, LabelType> = {
  URGENT: 'error',
  HIGH: 'warn',
  NORMAL: 'primary',
  LOW: 'accent',
};

@Component({
  imports: [LabelComponent],
  selector: 'issue-priority',
  template: ` <eamx-label [label]="label()" [type]="type()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssuePriorityComponent {
  priority = input.required<IssuePriority>();

  label = computed(() => IssuePriorityNames[this.priority()] || 'Normal');
  type = computed(() => LABEL_TYPE_MAP[this.priority()] || 'default');
}
