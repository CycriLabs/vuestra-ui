import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { BadgeComponent, BadgeType } from '@eam-js/components/badge';
import { IssuePriority, IssuePriorityNames } from '@eam-js/projects/api';

const PRIORITY_MAP: Record<IssuePriority, BadgeType> = {
  URGENT: 'danger',
  HIGH: 'warning',
  NORMAL: 'success',
  LOW: 'info',
};

@Component({
  imports: [BadgeComponent],
  selector: 'issue-priority',
  template: `<eamx-badge [type]="type()" [attr.title]="label()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssuePriorityComponent {
  priority = input.required<IssuePriority>();

  label = computed(() => IssuePriorityNames[this.priority()] || 'Normal');
  type = computed(() => PRIORITY_MAP[this.priority()]);
}
