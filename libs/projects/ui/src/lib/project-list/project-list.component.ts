import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { ViewState } from '@eam-js/components/view-container';
import { ProjectDto } from '@eam-js/projects/api';

@Component({
  selector: 'project-list',
  templateUrl: './project-list.component.html',
  styleUrls: ['./project-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectListComponent {
  @Input() view: ViewState<ProjectDto[]> | null = null;

  @Output() delete = new EventEmitter<ProjectDto>();

  displayedColumns = ['ative', 'name', 'actions'];

  deleteProject(project: ProjectDto) {
    this.delete.emit(project);
  }
}
