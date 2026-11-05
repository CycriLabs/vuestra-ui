import { Component, computed, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox, NotificationBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { BacklogSections } from './backlog-sections';
import { ProjectScrumStore } from './project-scrum-store';
import { ProjectSprintActions } from './project-sprint-actions';
import { backlogSections } from './scrum-layout';

/**
 * Backlog of a Scrum project: the active and planned sprints above the
 * backlog. Issues are ranked and planned by drag & drop, and sprints are
 * created, started and completed from here.
 */
@Component({
  selector: 'project-backlog',
  imports: [
    TranslocoDirective,
    ApiErrorBox,
    BacklogSections,
    Button,
    Icon,
    NotificationBox,
    SkeletonDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewBacklog'">
      @if (projectQuery.isError()) {
        <vx-api-error-box [query]="projectQuery" />
      } @else if (projectQuery.isLoading()) {
        <div *vxSkeleton="true; height: '300px'"></div>
      } @else if (!store.scrumEnabled()) {
        <vx-notification-box type="info">
          {{ t('scrumDisabled') }}
        </vx-notification-box>
      } @else if (store.failedQuery(); as query) {
        <vx-api-error-box [query]="query" />
      } @else if (store.loading()) {
        <div *vxSkeleton="true; height: '300px'"></div>
      } @else {
        <div class="mb-2 flex items-center justify-end gap-2">
          <button
            variant="outline"
            vx-button
            (click)="actions.openSprintDialog()"
          >
            <vx-icon>add</vx-icon> {{ t('createSprint') }}
          </button>
        </div>

        <backlog-sections
          actions
          [assigneeNames]="store.assigneeNames()"
          [canStart]="!store.activeSprint()"
          [disabled]="store.moving()"
          [projectSlug]="store.projectSlug()"
          [sections]="sections()"
          (completeSprint)="actions.openCompleteDialog($event)"
          (deleteSprint)="actions.deleteSprint($event)"
          (editSprint)="actions.openSprintDialog($event)"
          (moved)="store.moveIssue($event)"
          (startSprint)="actions.openStartDialog($event)"
        />
      }
    </ng-container>
  `,
  providers: [ProjectScrumStore, ProjectSprintActions],
})
export class ProjectBacklog {
  protected readonly store = inject(ProjectScrumStore);
  protected readonly actions = inject(ProjectSprintActions);
  protected readonly projectQuery = this.store.projectQuery;

  protected readonly sections = computed(() =>
    backlogSections(this.store.sprints(), this.store.issues())
  );
}
