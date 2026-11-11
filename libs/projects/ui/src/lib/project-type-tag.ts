import { Component, computed, input } from '@angular/core';
import { Tag } from '@vuestra/components/tag';
import { translate } from '@vuestra/core/i18n';
import { ProjectType, ProjectTypeMapping } from '@vuestra/projects/api';

@Component({
  selector: 'project-type-tag',
  imports: [Tag],
  template: `<vx-tag outline variant="primary">{{ label() }}</vx-tag>`,
  // centered like the other tags instead of sitting on the text baseline
  host: { class: 'inline-flex' },
})
export class ProjectTypeTag {
  readonly type = input.required<ProjectType>();

  protected readonly label = computed(() =>
    translate(ProjectTypeMapping[this.type()])
  );
}
