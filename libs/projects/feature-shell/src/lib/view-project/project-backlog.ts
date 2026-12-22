import { Component, computed, inject } from '@angular/core';
import { ApiErrorBox, NotificationBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { BacklogSections } from './backlog-sections';
import { ProjectScrumStore } from './project-scrum-store';
import { ProjectSprintActions } from './project-sprint-actions';
import { backlogSections } from './scrum-layout';
import { ViewProjectStore } from './view-project-store';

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
          {{
            t(
              projectStore.canEdit() ? 'scrumDisabled' : 'scrumDisabledReadonly'
            )
          }}
        </vx-notification-box>
      } @else if (store.failedQuery(); as query) {
        <vx-api-error-box [query]="query" />
      } @else if (store.loading()) {
        <div *vxSkeleton="true; height: '300px'"></div>
      } @else {
        <backlog-sections
          [actions]="projectStore.canEdit()"
          [assigneeNames]="store.assigneeNames()"
          [canAddIssue]="projectStore.canCreateIssues()"
          [canStart]="!store.activeSprint()"
          [disabled]="store.moving()"
          [doneStateIds]="store.doneStateIds()"
          [projectSlug]="store.projectSlug()"
          [readonly]="!projectStore.canEdit()"
          [sections]="sections()"
          [states]="states()"
          (addIssue)="onAddIssue()"
          (completeSprint)="actions.openCompleteDialog($event)"
          (createSprint)="actions.openSprintDialog()"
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

  protected readonly projectStore = inject(ViewProjectStore);

  protected readonly sections = computed(() =>
    backlogSections(this.store.sprints(), this.store.issues())
  );
  protected readonly states = computed(
    () =>
      new Map(
        (this.store.workflowQuery.data()?.states ?? []).map(state => [
          state.id,
          state,
        ])
      )
  );

  /** Creates an issue, which lands in the backlog. */
  protected onAddIssue() {
    const project = this.projectQuery.data();
    if (project) {
      this.projectStore.openCreateIssueDialog(project);
    }
  }
}
