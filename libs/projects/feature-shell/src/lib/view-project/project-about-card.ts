import { Component, inject, input } from '@angular/core';
import { CardImports } from '@vuestra/components/card';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { FilterChip } from '@vuestra/components/filter-chip';
import { Switch } from '@vuestra/components/switch';
import { injectMutation } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  DateFormatOptions,
  TimeAgoPipe,
  TranslocoDatePipe,
} from '@vuestra/core/l10n';
import { PersonAvatarLazy } from '@vuestra/persons/shared';
import { ProjectDto } from '@vuestra/projects/api';
import { ProjectsRepository } from '@vuestra/projects/data-access';
import { ProjectDescription } from '@vuestra/projects/ui';
import { ViewProjectStore } from './view-project-store';

/**
 * Description, people, dates and planning of a project. Without a manager,
 * "Set manager" opens the edit dialog on that field.
 */
@Component({
  selector: 'project-about-card',
  imports: [
    TranslocoDirective,
    CardImports,
    DateTimeDisplayComponent,
    FilterChip,
    Switch,
    TimeAgoPipe,
    TranslocoDatePipe,
    PersonAvatarLazy,
    ProjectDescription,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewProject'">
      @let p = project();
      <vx-card>
        <vx-card-header>
          <vx-card-title>{{ t('about') }}</vx-card-title>
        </vx-card-header>
        <vx-card-content class="flex flex-col gap-4">
          <project-description
            class="block [&_.ql-container]:[font-family:inherit] [&_.ql-editor]:p-0 [&_.ql-editor]:text-sm"
            [class.text-muted-foreground]="!p.description"
            [description]="
              p.description ||
              t(canEdit() ? 'noProjectDescription' : 'noDescription')
            "
            [readonly]="!canEdit()"
            (update)="onDescriptionUpdate(p.slug, $event)"
          />

          <dl
            class="[&_dt]:text-muted-foreground grid grid-cols-[--spacing(20)_minmax(0,1fr)] items-center gap-x-3 gap-y-2.5 text-sm [&_dd]:min-w-0"
          >
            <dt>{{ t('manager') }}</dt>
            <dd>
              @if (p.manager) {
                <person-avatar-lazy showName [personId]="p.manager" />
              } @else if (!canEdit()) {
                <span class="text-muted-foreground">—</span>
              } @else {
                <button
                  class="max-w-full"
                  vx-filter-chip
                  [title]="t('setManager')"
                  (click)="onSetManager(p)"
                >
                  <span class="truncate">{{ t('setManager') }}</span>
                </button>
              }
            </dd>
            <dt>{{ t('creator') }}</dt>
            <dd>
              <person-avatar-lazy showName [personId]="p.creator" />
            </dd>
            <dt>{{ t('created') }}</dt>
            <dd>
              <vx-date-time [date]="p.created" [options]="dateOptions" />
            </dd>
            <dt>{{ t('updated') }}</dt>
            <dd [title]="p.updated | translocoDate: dateTimeOptions">
              {{ p.updated | timeAgo }}
            </dd>
            <dt>{{ t('planning') }}</dt>
            <dd>
              @if (canEdit()) {
                <vx-switch
                  showLabels
                  [ariaLabel]="t('planning')"
                  [checked]="p.scrumEnabled"
                  [disabled]="updateProjectMutation.isPending()"
                  [offLabel]="t('scrumOff')"
                  [onLabel]="t('scrumOn')"
                  (checkedChange)="onScrumChange(p.slug, $event)"
                />
              } @else {
                {{ t(p.scrumEnabled ? 'scrumOn' : 'scrumOff') }}
              }
            </dd>
          </dl>
        </vx-card-content>
      </vx-card>
    </ng-container>
  `,
})
export class ProjectAboutCard {
  readonly project = input.required<ProjectDto>();

  private readonly repository = inject(ProjectsRepository);
  private readonly store = inject(ViewProjectStore);

  protected readonly canEdit = this.store.canEdit;
  protected readonly dateOptions: DateFormatOptions = { dateStyle: 'medium' };
  protected readonly dateTimeOptions: DateFormatOptions = {
    dateStyle: 'medium',
    timeStyle: 'short',
  };

  readonly updateProjectMutation = injectMutation(() =>
    this.repository.updateProject()
  );

  onSetManager(project: ProjectDto) {
    this.store.openEditProjectDialog(project, 'manager');
  }

  /** Plans the project in sprints (Scrum), which shows the Scrum views. */
  onScrumChange(projectSlug: string, scrumEnabled: boolean) {
    this.updateProjectMutation.mutate({
      projectSlug,
      payload: { scrumEnabled },
    });
  }

  onDescriptionUpdate(projectSlug: string, description: string) {
    this.updateProjectMutation.mutate({
      projectSlug,
      payload: { description },
    });
  }
}
