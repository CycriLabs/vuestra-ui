import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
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
  @Input() state = ProjectState.ACTIVE;

  get label() {
    return ProjectStateNames[this.state];
  }

  get type() {
    return this.state === ProjectState.ACTIVE ? 'primary' : 'default';
  }
}
