import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { LabelComponent } from '@eam-js/components/label';
import { translate } from '@eam-js/core/i18n';
import { ProjectState, ProjectStateMapping } from '@eam-js/projects/api';

@Component({
  selector: 'project-status-tag',
  imports: [LabelComponent],
  template: `<eamx-label [label]="label()" [type]="type()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectStatusTag {
  readonly state = input.required({
    transform: (value: ProjectState | undefined) => (value ? value : 'UNKNOWN'),
  });

  protected readonly label = computed(() =>
    translate(ProjectStateMapping[this.state()])
  );
  protected readonly type = computed(() =>
    this.state() === 'ACTIVE' ? 'success' : 'default'
  );
}
