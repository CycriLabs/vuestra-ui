import { Component, computed, input } from '@angular/core';
import { Tag, TagVariant } from '@eam-js/components/tag';
import { translate } from '@eam-js/core/i18n';
import { IssuePriority, IssuePriorityMapping } from '@eam-js/projects/api';

const TAG_VARIANT_MAP: Record<IssuePriority, TagVariant> = {
  URGENT: 'error',
  HIGH: 'warning',
  NORMAL: 'primary',
  LOW: 'secondary',
};

@Component({
  selector: 'issue-priority-tag',
  imports: [Tag],
  template: ` <eamx-tag [variant]="type()">{{ label() }}</eamx-tag>`,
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
