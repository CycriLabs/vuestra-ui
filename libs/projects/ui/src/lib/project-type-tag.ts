import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { LabelComponent } from '@eam-js/components/label';
import { translate } from '@eam-js/core/i18n';
import { ProjectType, ProjectTypeMapping } from '@eam-js/projects/api';

@Component({
  selector: 'project-type-tag',
  imports: [LabelComponent],
  template: `<eamx-label type="primary" [label]="label()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectTypeTag {
  readonly type = input.required<ProjectType>();

  protected readonly label = computed(() =>
    translate(ProjectTypeMapping[this.type()])
  );
}
