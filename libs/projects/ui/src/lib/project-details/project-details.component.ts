import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@eam-js/components/attribute-list';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { ProjectDto, ProjectTypeNames } from '@eam-js/projects/api';
import { ProjectDescriptionComponent } from '../project-description/project-description.component';
import { ProjectStatusComponent } from '../project-status/project-status.component';

@Component({
  imports: [
    MatCardModule,
    AttributeListComponent,
    AttributeComponent,
    DateTimeDisplayComponent,
    SkeletonDirective,
    ProjectStatusComponent,
    ProjectDescriptionComponent,
  ],
  selector: 'project-details',
  templateUrl: './project-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDetailsComponent {
  project = input.required<ProjectDto | null>();
  loading = input(false, { transform: booleanAttribute });

  type = computed(() =>
    this.project()?.type ? ProjectTypeNames[this.project()!.type] || '' : ''
  );
}
