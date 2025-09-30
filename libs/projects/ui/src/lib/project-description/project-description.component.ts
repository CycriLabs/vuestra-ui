import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  input,
} from '@angular/core';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { ProjectDto } from '@eam-js/projects/api';

@Component({
  selector: 'project-description',
  imports: [SkeletonDirective],
  template: `
    <div
      *eamxSkeleton="loading(); width: 'rand'; repeat: 4; className: 'mb-1'"
      [innerHTML]="project().description"
    ></div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDescriptionComponent {
  readonly project = input.required<ProjectDto>();
  readonly loading = input(false, { transform: booleanAttribute });
}
