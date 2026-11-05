import { Component, computed, input } from '@angular/core';
import { Tag, TagVariant } from '@vuestra/components/tag';
import { translate } from '@vuestra/core/i18n';
import { IssuePriority, IssuePriorityMapping } from '@vuestra/projects/api';

const TAG_VARIANT_MAP: Record<IssuePriority, TagVariant> = {
  URGENT: 'error',
  HIGH: 'warning',
  NORMAL: 'primary',
  LOW: 'secondary',
};

@Component({
  selector: 'issue-priority-tag',
  imports: [Tag],
  template: ` <vx-tag [variant]="type()">{{ label() }}</vx-tag>`,
})
export class IssuePriorityTag {
  readonly priority = input.required<IssuePriority>();

  protected readonly label = computed(() =>
    translate(IssuePriorityMapping[this.priority()])
  );
  protected readonly type = computed(
    () => TAG_VARIANT_MAP[this.priority()] || 'default'
  );
}
