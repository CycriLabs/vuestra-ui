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
  selector: 'project-details',
  imports: [
    MatCardModule,
    AttributeListComponent,
    AttributeComponent,
    DateTimeDisplayComponent,
    SkeletonDirective,
    ProjectStatusComponent,
    ProjectDescriptionComponent,
  ],
  template: `
    <mat-card>
      <mat-card-header>
        <mat-card-title>Details</mat-card-title>
      </mat-card-header>

      <mat-card-content>
        <project-description [loading]="loading()" [project]="project()" />

        <div class="d-flex">
          <eamx-attribute-list class="w-50">
            <eamx-attribute key="Type">
              <span *eamxSkeleton="loading()">{{ type() }}</span>
            </eamx-attribute>
            <eamx-attribute key="Status">
              <project-status
                *eamxSkeleton="loading()"
                [state]="project().state"
              />
            </eamx-attribute>
          </eamx-attribute-list>

          <eamx-attribute-list class="w-50">
            <eamx-attribute key="Creator">
              <span *eamxSkeleton="loading()">{{ project().creator }}</span>
            </eamx-attribute>
            <eamx-attribute key="Created">
              <eamx-date-time
                *eamxSkeleton="loading()"
                [date]="project().created"
              />
            </eamx-attribute>
            <eamx-attribute key="Updated">
              <eamx-date-time
                *eamxSkeleton="loading()"
                [date]="project().updated"
              />
            </eamx-attribute>
          </eamx-attribute-list>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDetailsComponent {
  readonly project = input.required<ProjectDto>();
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly type = computed(
    () => ProjectTypeNames[this.project().type] || ''
  );
}
