import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { LabelComponent } from '@eam-js/components/label';
import { ProjectState, ProjectStateNames } from '@eam-js/projects/api';

@Component({
  imports: [LabelComponent],
  selector: 'project-status',
  template: `<eamx-label [label]="label()" [type]="type()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectStatusComponent {
  state = input(ProjectState.UNKNOWN, {
    transform: (value: ProjectState | undefined) =>
      value ? value : ProjectState.UNKNOWN,
  });

  label = computed(() => ProjectStateNames[this.state()!]);
  type = computed(() =>
    this.state() === ProjectState.ACTIVE ? 'primary' : 'default'
  );
}
