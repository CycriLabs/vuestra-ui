import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@eam-js/components/attribute-list';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { PersonAvatarLazy } from '@eam-js/persons/shared';
import { ProjectDto } from '@eam-js/projects/api';
import { ProjectDescription } from './project-description';
import { ProjectStatusTag } from './project-status-tag';
import { ProjectTypeTag } from './project-type-tag';

@Component({
  selector: 'project-details',
  imports: [
    MatCardModule,
    TranslocoDirective,
    AttributeListComponent,
    AttributeComponent,
    DateTimeDisplayComponent,
    PersonAvatarLazy,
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
        <project-description [description]="project().description || ''" />

        <div class="d-flex">
          <eamx-attribute-list class="w-50">
            <eamx-attribute [key]="t('manager')">
              @if (project().manager; as personId) {
                <person-avatar-lazy showInfo="true" [personId]="personId" />
              }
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
              @if (project().creator; as personId) {
                <person-avatar-lazy showInfo="true" [personId]="personId" />
              }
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
    </mat-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDetails {
  readonly project = input.required<ProjectDto>();
}
