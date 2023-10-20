import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { RouterModule } from '@angular/router';
import { LabelModule } from '@eam-js/components/label';
import { NotificationModule } from '@eam-js/components/notification';
import { SkeletonModule } from '@eam-js/components/skeleton';
import {
  ViewContainerModule,
  ViewState,
} from '@eam-js/components/view-container';
import { ProjectDto } from '@eam-js/projects/api';
import { ProjectStatusComponent } from '../project-status/project-status.component';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    LabelModule,
    NotificationModule,
    SkeletonModule,
    ViewContainerModule,
    ProjectStatusComponent,
  ],
  selector: 'project-list',
  templateUrl: './project-list.component.html',
  styleUrls: ['./project-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectListComponent {
  @Input({ required: true }) view: ViewState<ProjectDto[]> | null = null;

  @Output() delete = new EventEmitter<ProjectDto>();

  displayedColumns = ['ative', 'name', 'actions'];

  deleteProject(project: ProjectDto) {
    this.delete.emit(project);
  }
}
