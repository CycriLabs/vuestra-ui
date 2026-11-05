import { Component, computed, input } from '@angular/core';
import { Tag, TagVariant } from '@vuestra/components/tag';
import { translate } from '@vuestra/core/i18n';
import { ProjectState, ProjectStateMapping } from '@vuestra/projects/api';

const COLOR_MAPPING: Record<ProjectState, TagVariant> = {
  ACTIVE: 'success',
  INACTIVE: 'warning',
  ARCHIVED: 'secondary',
  UNKNOWN: 'error',
};

@Component({
  selector: 'project-status-tag',
  imports: [Tag],
  template: `<vx-tag [variant]="type()">{{ label() }}</vx-tag>`,
})
export class ProjectStatusTag {
  readonly state = input.required<ProjectState>();

  protected readonly label = computed(() =>
    translate(ProjectStateMapping[this.state()])
  );
  protected readonly type = computed(() => COLOR_MAPPING[this.state()]);
}
