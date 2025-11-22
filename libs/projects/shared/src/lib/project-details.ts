import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
} from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@eam-js/components/attribute-list';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { injectMutation } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { PersonAvatarLazy, PersonPicker } from '@eam-js/persons/shared';
import { ProjectDto } from '@eam-js/projects/api';
import { ProjectsRepository } from '@eam-js/projects/data-access';
import {
  ProjectDescription,
  ProjectStatusTag,
  ProjectTypeTag,
} from '@eam-js/projects/ui';

@Component({
  selector: 'project-details',
  imports: [
    MatCardModule,
    TranslocoDirective,
    AttributeListComponent,
    AttributeComponent,
    DateTimeDisplayComponent,
    PersonAvatarLazy,
    PersonPicker,
    ProjectStatusTag,
    ProjectDescription,
    ProjectTypeTag,
  ],
  template: `
    <mat-card *transloco="let t; prefix: 'projects.secViewProject'">
      <mat-card-header>
        <mat-card-title>{{ t('detailsTitle') }}</mat-card-title>
      </mat-card-header>

      <mat-card-content>
        <div class="d-flex">
          <eamx-attribute-list class="w-50">
            <eamx-attribute [key]="t('manager')">
              <person-picker
                showInfo="true"
                [personId]="project().manager"
                (selected)="onManagerSelected($event)"
              />
            </eamx-attribute>
            <eamx-attribute [key]="t('type')">
              <project-type-tag [type]="project().type" />
            </eamx-attribute>
            <eamx-attribute [key]="t('status')">
              <project-status-tag [state]="project().state" />
            </eamx-attribute>
          </eamx-attribute-list>

          <eamx-attribute-list class="w-50">
            <eamx-attribute [key]="t('creator')">
              <person-avatar-lazy
                cardTrigger="hover"
                showInfo="true"
                [personId]="project().creator"
              />
            </eamx-attribute>
            <eamx-attribute [key]="t('created')">
              <eamx-date-time [date]="project().created" />
            </eamx-attribute>
            <eamx-attribute [key]="t('updated')">
              <eamx-date-time [date]="project().updated" />
            </eamx-attribute>
          </eamx-attribute-list>
        </div>
      </mat-card-content>

      <project-description
        class="p-3"
        [description]="project().description || t('noProjectDescription')"
        (update)="onDescriptionUpdate($event)"
      />
    </mat-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDetails {
  readonly project = input.required<ProjectDto>();

  private readonly repository = inject(ProjectsRepository);

  readonly updateProjectMutation = injectMutation(() =>
    this.repository.updateProject()
  );

  onManagerSelected({ id }: { id: string }) {
    this.updateProjectMutation.mutate({
      projectSlug: this.project().slug,
      payload: { manager: id },
    });
  }

  onDescriptionUpdate(description: string) {
    this.updateProjectMutation.mutate({
      projectSlug: this.project().slug,
      payload: { description },
    });
  }
}
