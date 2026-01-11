import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { Badge, BadgeType } from '@eam-js/components/badge';
import { translate } from '@eam-js/core/i18n';
import { IssuePriority, IssuePriorityMapping } from '@eam-js/projects/api';

const BADGE_TYPE_MAP: Record<IssuePriority, BadgeType> = {
  URGENT: 'error',
  HIGH: 'warning',
  NORMAL: 'primary',
  LOW: 'secondary',
};

@Component({
  selector: 'issue-priority-tag',
  imports: [Badge],
  template: ` <eamx-badge [label]="label()" [type]="type()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssuePriorityTag {
  readonly priority = input.required<IssuePriority>();

  protected readonly label = computed(() =>
    translate(IssuePriorityMapping[this.priority()])
  );
  protected readonly type = computed(
    () => BADGE_TYPE_MAP[this.priority()] || 'default'
  );
}
