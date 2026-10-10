import { Component, computed, input } from '@angular/core';
import { Tag, TagVariant } from '@eam-js/components/tag';
import { translate } from '@eam-js/core/i18n';
import { ProjectState, ProjectStateMapping } from '@eam-js/projects/api';

const COLOR_MAPPING: Record<ProjectState, TagVariant> = {
  ACTIVE: 'success',
  INACTIVE: 'warning',
  ARCHIVED: 'secondary',
  UNKNOWN: 'error',
};

@Component({
  selector: 'project-status-tag',
  imports: [Tag],
  template: `<eamx-tag [variant]="type()">{{ label() }}</eamx-tag>`,
})
export class ProjectStatusTag {
  readonly state = input.required<ProjectState>();

  protected readonly label = computed(() =>
    translate(ProjectStateMapping[this.state()])
  );
  protected readonly type = computed(() => COLOR_MAPPING[this.state()]);
}
