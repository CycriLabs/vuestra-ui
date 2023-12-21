import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Input,
  booleanAttribute,
} from '@angular/core';
import { SkeletonModule } from '@eam-js/components/skeleton';
import { ProjectDto } from '@eam-js/projects/api';

@Component({
  standalone: true,
  imports: [CommonModule, SkeletonModule],
  selector: 'project-description',
  templateUrl: './project-description.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDescriptionComponent {
  @Input({ required: true }) project: ProjectDto | null = null;
  @Input({ transform: booleanAttribute }) loading = false;
}
