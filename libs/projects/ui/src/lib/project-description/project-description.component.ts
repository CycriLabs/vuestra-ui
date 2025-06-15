import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  input,
} from '@angular/core';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { ProjectDto } from '@eam-js/projects/api';

@Component({
  imports: [SkeletonDirective],
  selector: 'project-description',
  template: `
    <div
      *eamxSkeleton="loading(); width: 'rand'; repeat: 4; className: 'mb-1'"
      [innerHTML]="project()?.description"
    ></div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDescriptionComponent {
  project = input.required<ProjectDto | null>();
  loading = input(false, { transform: booleanAttribute });
}
