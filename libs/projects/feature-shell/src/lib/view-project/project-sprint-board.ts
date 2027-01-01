import { Component, inject, viewChild } from '@angular/core';
import { BoardMove } from '@vuestra/pro/board';
import { ApiErrorBox, NotificationBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { Observable, of } from 'rxjs';
import { ProjectScrumStore } from './project-scrum-store';
import { ProjectSprintActions } from './project-sprint-actions';
import { ViewProjectStore } from './view-project-store';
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
          {{ t(canEdit() ? 'scrumDisabled' : 'scrumDisabledReadonly') }}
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
        <sprint-board
          class="grow"
          [assigneeNames]="store.assigneeNames()"
          [disabled]="store.moving()"
          [issues]="store.activeSprintIssues()"
          [projectSlug]="store.projectSlug()"
          [readonly]="!canEdit()"
          [sprint]="sprint"
          [workflow]="workflowQuery.data()"
          (completeSprint)="actions.openCompleteDialog($event)"
          (moved)="onMoved($event)"
        />
      } @else {
        <vx-notification-box type="info">
          {{ t(canEdit() ? 'noActiveSprint' : 'noActiveSprintReadonly') }}
        </vx-notification-box>
      }
    </ng-container>
  `,
  providers: [ProjectScrumStore, ProjectSprintActions],
  host: {
    class: 'flex grow flex-col',
  },
})
export class ProjectSprintBoard {
  protected readonly store = inject(ProjectScrumStore);
  protected readonly actions = inject(ProjectSprintActions);
  protected readonly canEdit = inject(ViewProjectStore).canEdit;
  private readonly board = viewChild(SprintBoard);
  protected readonly projectQuery = this.store.projectQuery;
  protected readonly workflowQuery = this.store.workflowQuery;

  /** Asks before an unsaved text of the open issue gets lost. */
  confirmLeave(): Observable<boolean> {
    return this.board()?.confirmLeave() ?? of(true);
  }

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
