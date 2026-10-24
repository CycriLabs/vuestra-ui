import { Component, inject } from '@angular/core';
import { BoardMove } from '@eam-js/components/board';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { ApiErrorBox, NotificationBox } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { ProjectScrumStore } from './project-scrum-store';
import { ProjectSprintActions } from './project-sprint-actions';
import { ScrumIssue } from './scrum-layout';
import { SprintBoard } from './sprint-board';

/**
 * Board of the active sprint of a Scrum project. Moving a card changes the
 * workflow state of its issue; only moves along a transition of the workflow
 * can be dropped.
 */
@Component({
  selector: 'project-sprint-board',
  imports: [
    TranslocoDirective,
    ApiErrorBox,
    Button,
    Icon,
    NotificationBox,
    SkeletonDirective,
    SprintBoard,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewSprint'">
      @if (projectQuery.isError()) {
        <vx-api-error-box [query]="projectQuery" />
      } @else if (projectQuery.isLoading()) {
        <div *vxSkeleton="true; height: '300px'"></div>
      } @else if (!store.scrumEnabled()) {
        <vx-notification-box type="info">
          {{ t('scrumDisabled') }}
        </vx-notification-box>
      } @else if (!store.workflowId()) {
        <vx-notification-box type="info">
          {{ t('noWorkflow') }}
        </vx-notification-box>
      } @else if (store.failedQuery(); as query) {
        <vx-api-error-box [query]="query" />
      } @else if (workflowQuery.isError()) {
        <vx-api-error-box [query]="workflowQuery" />
      } @else if (store.loading() || !workflowQuery.isSuccess()) {
        <div *vxSkeleton="true; height: '300px'"></div>
      } @else if (store.activeSprint(); as sprint) {
        <div class="mb-2 flex items-center justify-end gap-2">
          <button
            variant="outline"
            vx-button
            (click)="actions.openCompleteDialog(sprint)"
          >
            <vx-icon>flag</vx-icon> {{ t('complete') }}
          </button>
        </div>
        <sprint-board
          class="min-h-0 flex-1"
          [assigneeNames]="store.assigneeNames()"
          [disabled]="store.moving()"
          [issues]="store.activeSprintIssues()"
          [projectSlug]="store.projectSlug()"
          [sprint]="sprint"
          [workflow]="workflowQuery.data()"
          (moved)="onMoved($event)"
        />
      } @else {
        <vx-notification-box type="info">
          {{ t('noActiveSprint') }}
        </vx-notification-box>
      }
    </ng-container>
  `,
  providers: [ProjectScrumStore, ProjectSprintActions],
  host: {
    class: 'flex flex-col h-full',
  },
})
export class ProjectSprintBoard {
  protected readonly store = inject(ProjectScrumStore);
  protected readonly actions = inject(ProjectSprintActions);
  protected readonly projectQuery = this.store.projectQuery;
  protected readonly workflowQuery = this.store.workflowQuery;

  protected onMoved(move: BoardMove<ScrumIssue>) {
    // Cards are ordered by the board; only the workflow state is saved.
    if (move.from.columnId === move.to.columnId) {
      return;
    }

    this.store.changeStateMutation.mutate(
      { issue: move.item, workflowStateId: move.to.columnId },
      { onError: () => move.revert() }
    );
  }
}
