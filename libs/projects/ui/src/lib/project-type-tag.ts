import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { Badge } from '@eam-js/components/badge';
import { translate } from '@eam-js/core/i18n';
import { ProjectType, ProjectTypeMapping } from '@eam-js/projects/api';

@Component({
  selector: 'project-type-tag',
  imports: [Badge],
  template: `<eamx-badge type="primary" [label]="label()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectTypeTag {
  readonly type = input.required<ProjectType>();

  protected readonly label = computed(() =>
    translate(ProjectTypeMapping[this.type()])
  );
}
