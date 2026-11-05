import { Component, computed, input } from '@angular/core';
import { Tag } from '@vuestra/components/tag';
import { translate } from '@vuestra/core/i18n';
import { ProjectType, ProjectTypeMapping } from '@vuestra/projects/api';

@Component({
  selector: 'project-type-tag',
  imports: [Tag],
  template: `<vx-tag variant="primary">{{ label() }}</vx-tag>`,
})
export class ProjectTypeTag {
  readonly type = input.required<ProjectType>();

  protected readonly label = computed(() =>
    translate(ProjectTypeMapping[this.type()])
  );
}
