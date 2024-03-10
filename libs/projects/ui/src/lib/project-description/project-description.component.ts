import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  input,
} from '@angular/core';
import { SkeletonModule } from '@eam-js/components/skeleton';
import { ProjectDto } from '@eam-js/projects/api';

@Component({
  standalone: true,
  imports: [SkeletonModule],
  selector: 'project-description',
  templateUrl: './project-description.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDescriptionComponent {
  project = input.required<ProjectDto | null>();
  loading = input(false, { transform: booleanAttribute });
}
