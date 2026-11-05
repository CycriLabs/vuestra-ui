import { Component, computed, input } from '@angular/core';
import { Tag, TagVariant } from '@vuestra/components/tag';
import { translate } from '@vuestra/core/i18n';
import {
  WorkflowStateCategory,
  WorkflowStateCategoryMapping,
} from '@vuestra/projects/api';

const TAG_VARIANT_MAP: Record<WorkflowStateCategory, TagVariant> = {
  TODO: 'default',
  IN_PROGRESS: 'info',
  DONE: 'success',
};

@Component({
  selector: 'workflow-state-category-tag',
  imports: [Tag],
  template: ` <vx-tag [variant]="variant()">{{ label() }}</vx-tag>`,
})
export class WorkflowStateCategoryTag {
  readonly category = input.required<WorkflowStateCategory>();

  protected readonly label = computed(() =>
    translate(WorkflowStateCategoryMapping[this.category()])
  );
  protected readonly variant = computed(
    () => TAG_VARIANT_MAP[this.category()] ?? 'default'
  );
}
