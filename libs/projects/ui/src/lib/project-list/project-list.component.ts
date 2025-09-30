import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { NotificationComponent } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import {
  ViewContainerComponent,
  ViewState,
} from '@eam-js/components/view-container';
import { ProjectDto } from '@eam-js/projects/api';
import { ProjectStatusComponent } from '../project-status/project-status.component';

@Component({
  selector: 'project-list',
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    DateTimeDisplayComponent,
    NotificationComponent,
    SkeletonDirective,
    ViewContainerComponent,
    ProjectStatusComponent,
  ],
  templateUrl: './project-list.component.html',
  styleUrls: ['./project-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectListComponent {
  readonly view = input.required<ViewState<ProjectDto[]> | null>();

  readonly delete = output<ProjectDto>();

  protected readonly displayedColumns = ['active', 'name', 'actions'];

  deleteProject(project: ProjectDto) {
    this.delete.emit(project);
  }
}
