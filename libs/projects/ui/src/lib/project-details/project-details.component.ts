import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ProjectDto, ProjectTypeNames } from '@eam-js/projects/api';

@Component({
  selector: 'project-details',
  templateUrl: './project-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDetailsComponent {
  @Input() project: ProjectDto | null = null;
  @Input() loading = false;

  get type() {
    return this.project?.type ? ProjectTypeNames[this.project.type] || '' : '';
  }
}
