import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@eam-js/components/attribute-list';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { injectMutation } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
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
    MatCardModule,
    TranslocoDirective,
    AttributeListComponent,
    AttributeComponent,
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
      <eamx-api-error-box [query]="projectQuery" />
    } @else if (projectQuery.isLoading()) {
      <div *eamxSkeleton="true; height: '200px'"></div>
    } @else if (projectQuery.isSuccess()) {
      @let project = projectQuery.data();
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
                  [personId]="project.manager"
                  (selected)="onManagerSelected(project.slug, $event)"
                />
              </eamx-attribute>
              <eamx-attribute [key]="t('type')">
                <project-type-tag [type]="project.type" />
              </eamx-attribute>
              <eamx-attribute [key]="t('status')">
                <project-status-tag [state]="project.state" />
              </eamx-attribute>
            </eamx-attribute-list>

            <eamx-attribute-list class="w-50">
              <eamx-attribute [key]="t('creator')">
                <person-avatar-lazy
                  cardTrigger="hover"
                  showInfo="true"
                  [personId]="project.creator"
                />
              </eamx-attribute>
              <eamx-attribute [key]="t('created')">
                <eamx-date-time [date]="project.created" />
              </eamx-attribute>
              <eamx-attribute [key]="t('updated')">
                <eamx-date-time [date]="project.updated" />
              </eamx-attribute>
            </eamx-attribute-list>
          </div>
        </mat-card-content>

        <project-description
          class="p-3"
          [description]="project.description || t('noProjectDescription')"
          (update)="onDescriptionUpdate(project.slug, $event)"
        />
      </mat-card>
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

  onManagerSelected(projectSlug: string, { id }: { id: string }) {
    this.updateProjectMutation.mutate({
      projectSlug,
      payload: { manager: id },
    });
  }

  onDescriptionUpdate(projectSlug: string, description: string) {
    this.updateProjectMutation.mutate({
      projectSlug,
      payload: { description },
    });
  }
}
