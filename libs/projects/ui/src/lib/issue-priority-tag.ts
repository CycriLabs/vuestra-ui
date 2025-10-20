import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { LabelComponent } from '@eam-js/components/label';
import { LabelType } from '@eam-js/components/label/label.component';
import { translate } from '@eam-js/core/i18n';
import { IssuePriority, IssuePriorityMapping } from '@eam-js/projects/api';

const LABEL_TYPE_MAP: Record<IssuePriority, LabelType> = {
  URGENT: 'error',
  HIGH: 'warn',
  NORMAL: 'primary',
  LOW: 'accent',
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
