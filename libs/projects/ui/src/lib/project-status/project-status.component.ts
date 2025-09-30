import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { LabelComponent } from '@eam-js/components/label';
import { ProjectState, ProjectStateNames } from '@eam-js/projects/api';

@Component({
  selector: 'project-status',
  imports: [LabelComponent],
  template: `<eamx-label [label]="label()" [type]="type()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectStatusComponent {
  readonly state = input.required({
    transform: (value: ProjectState | undefined) =>
      value ? value : ProjectState.UNKNOWN,
  });

  protected readonly label = computed(() => ProjectStateNames[this.state()]);
  protected readonly type = computed(() =>
    this.state() === ProjectState.ACTIVE ? 'success' : 'default'
  );
}
