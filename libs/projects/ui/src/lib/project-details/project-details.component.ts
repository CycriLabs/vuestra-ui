import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Input,
  booleanAttribute,
} from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { AttributeListModule } from '@eam-js/components/attribute-list';
import { DateTimeDisplayModule } from '@eam-js/components/date-time-display';
import { SkeletonModule } from '@eam-js/components/skeleton';
import { ProjectDto, ProjectTypeNames } from '@eam-js/projects/api';
import { ProjectStatusComponent } from '../project-status/project-status.component';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    AttributeListModule,
    DateTimeDisplayModule,
    SkeletonModule,
    ProjectStatusComponent,
  ],
  selector: 'project-details',
  templateUrl: './project-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDetailsComponent {
  @Input({ required: true }) project: ProjectDto | null = null;
  @Input({ transform: booleanAttribute }) loading = false;

  get type() {
    return this.project?.type ? ProjectTypeNames[this.project.type] || '' : '';
  }
}
