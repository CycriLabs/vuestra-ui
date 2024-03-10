import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { LabelModule } from '@eam-js/components/label';
import { ProjectState, ProjectStateNames } from '@eam-js/projects/api';

@Component({
  standalone: true,
  imports: [CommonModule, LabelModule],
  selector: 'project-status',
  templateUrl: './project-status.component.html',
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
