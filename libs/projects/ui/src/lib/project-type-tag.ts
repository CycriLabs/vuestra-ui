import { Component, computed, input } from '@angular/core';
import { Tag } from '@eam-js/components/tag';
import { translate } from '@eam-js/core/i18n';
import { ProjectType, ProjectTypeMapping } from '@eam-js/projects/api';

@Component({
  selector: 'project-type-tag',
  imports: [Tag],
  template: `<eamx-tag variant="primary">{{ label() }}</eamx-tag>`,
})
export class ProjectTypeTag {
  readonly type = input.required<ProjectType>();

  protected readonly label = computed(() =>
    translate(ProjectTypeMapping[this.type()])
  );
}
