import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  input,
} from '@angular/core';
import { SkeletonDirective } from '@eam-js/components/skeleton';

@Component({
  selector: 'project-description',
  imports: [SkeletonDirective],
  template: `
    <div
      *eamxSkeleton="loading(); width: 'rand'; repeat: 4; className: 'mb-1'"
      [innerHTML]="description()"
    ></div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDescription {
  readonly description = input.required<string>();
  readonly loading = input(false, { transform: booleanAttribute });
}
