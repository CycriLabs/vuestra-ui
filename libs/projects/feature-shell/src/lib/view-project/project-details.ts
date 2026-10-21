import { Component, computed, inject } from '@angular/core';
import { EntityAttachments } from '@eam-js/attachments/shared';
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
import { ProjectComments } from '@eam-js/projects/shared';
import {
  ProjectDescription,
  ProjectStatusTag,
  ProjectTypeTag,
} from '@eam-js/projects/ui';
import { mockAttachmentsAdapter } from '../attachments/mock-attachments-adapter';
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
    ProjectComments,
    EntityAttachments,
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

      <vx-card
        *transloco="let t; prefix: 'projects.secViewProject'"
        class="mt-4"
      >
        <vx-card-header>
          <vx-card-title>{{ t('recentComments') }}</vx-card-title>
        </vx-card-header>

        <vx-card-content>
          @if (commentsQuery.isError()) {
            <vx-api-error-box [query]="commentsQuery" />
          } @else if (commentsQuery.isLoading()) {
            <div
              *vxSkeleton="true; repeat: 3; className: 'mb-2'; height: '48px'"
            ></div>
          } @else if (commentsQuery.isSuccess()) {
            <project-comments
              [comments]="commentsQuery.data()"
              [projectSlug]="project.slug"
            />
          }
        </vx-card-content>
      </vx-card>

      @if (attachmentsAdapter(); as adapter) {
        <vx-card
          *transloco="let t; prefix: 'projects.secViewProject'"
          class="mt-4"
        >
          <vx-card-header>
            <vx-card-title>{{ t('attachments') }}</vx-card-title>
          </vx-card-header>

          <vx-card-content>
            <entity-attachments [adapter]="adapter" />
          </vx-card-content>
        </vx-card>
      }
    }
  `,
})
export class ProjectDetails {
  private readonly repository = inject(ProjectsRepository);
  private readonly store = inject(ViewProjectStore);

  protected readonly projectQuery = this.store.projectQuery;
  protected readonly commentsQuery = this.store.commentsQuery;

  // TODO: back by the API (#476), until then the attachments are only kept in memory
  protected readonly attachmentsAdapter = computed(() => {
    const project = this.projectQuery.data();
    return project
      ? mockAttachmentsAdapter(
          ['attachments', 'PROJECT', project.id],
          project.creator
        )
      : null;
  });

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
