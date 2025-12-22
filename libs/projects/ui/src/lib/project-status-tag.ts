import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { LabelComponent, LabelType } from '@eam-js/components/label';
import { translate } from '@eam-js/core/i18n';
import { ProjectState, ProjectStateMapping } from '@eam-js/projects/api';

const COLOR_MAPPING: Record<ProjectState, LabelType> = {
  ACTIVE: 'success',
  INACTIVE: 'warning',
  ARCHIVED: 'secondary',
  UNKNOWN: 'error',
};

@Component({
  selector: 'project-status-tag',
  imports: [LabelComponent],
  template: `<eamx-label [label]="label()" [type]="type()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectStatusTag {
  readonly state = input.required<ProjectState>();

  protected readonly label = computed(() =>
    translate(ProjectStateMapping[this.state()])
  );
  protected readonly type = computed(() => COLOR_MAPPING[this.state()]);
}
