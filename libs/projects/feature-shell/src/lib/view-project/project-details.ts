import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@eam-js/components/attribute-list';
import { CardImports } from '@eam-js/components/card';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { injectMutation } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { PersonDto } from '@eam-js/persons/api';
import { PersonAvatarLazy, PersonPicker } from '@eam-js/persons/shared';
import { ProjectsRepository } from '@eam-js/projects/data-access';
import {
  ProjectDescription,
  ProjectStatusTag,
  ProjectTypeTag,
} from '@eam-js/projects/ui';
import { ViewProjectStore } from './view-project-store';

@Component({
  selector: 'project-details',
  imports: [
    TranslocoDirective,
    AttributeListComponent,
    AttributeComponent,
    CardImports,
    DateTimeDisplayComponent,
    SkeletonDirective,
    PersonAvatarLazy,
    PersonPicker,
    ProjectStatusTag,
    ProjectDescription,
    ProjectTypeTag,
    ApiErrorBox,
  ],
  template: `
    @if (projectQuery.isError()) {
      <vx-api-error-box [query]="projectQuery" />
    } @else if (projectQuery.isLoading()) {
      <div *vxSkeleton="true; height: '200px'"></div>
    } @else if (projectQuery.isSuccess()) {
      @let project = projectQuery.data();
      <vx-card *transloco="let t; prefix: 'projects.secViewProject'">
        <vx-card-header>
          <vx-card-title>{{ t('details') }}</vx-card-title>
        </vx-card-header>

        <vx-card-content>
          <div class="flex">
            <vx-attribute-list class="w-1/2">
              <vx-attribute [key]="t('manager')">
                <person-picker
                  showInfo="true"
                  [personId]="project.manager"
                  (selected)="onManagerSelected(project.slug, $event)"
                />
              </vx-attribute>
              <vx-attribute [key]="t('type')">
                <project-type-tag [type]="project.type" />
              </vx-attribute>
              <vx-attribute [key]="t('status')">
                <project-status-tag [state]="project.state" />
              </vx-attribute>
            </vx-attribute-list>

            <vx-attribute-list class="w-1/2">
              <vx-attribute [key]="t('creator')">
                <person-avatar-lazy
                  cardTrigger="hover"
                  showInfo="true"
                  [personId]="project.creator"
                />
              </vx-attribute>
              <vx-attribute [key]="t('created')">
                <vx-date-time [date]="project.created" />
              </vx-attribute>
              <vx-attribute [key]="t('updated')">
                <vx-date-time [date]="project.updated" />
              </vx-attribute>
            </vx-attribute-list>
          </div>

          <project-description
            class="p-3"
            [description]="project.description || t('noProjectDescription')"
            (update)="onDescriptionUpdate(project.slug, $event)"
          />
        </vx-card-content>
      </vx-card>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDetails {
  private readonly repository = inject(ProjectsRepository);
  private readonly store = inject(ViewProjectStore);

  protected readonly projectQuery = this.store.projectQuery;

  readonly updateProjectMutation = injectMutation(() =>
    this.repository.updateProject()
  );

  onManagerSelected(projectSlug: string, person: PersonDto | undefined) {
    this.updateProjectMutation.mutate({
      projectSlug,
      payload: { manager: person?.id },
    });
  }

  onDescriptionUpdate(projectSlug: string, description: string) {
    this.updateProjectMutation.mutate({
      projectSlug,
      payload: { description },
    });
  }
}
