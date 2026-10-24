import { Component, computed, inject, signal } from '@angular/core';
import { BoardMove } from '@eam-js/components/board';
import { NotificationBox } from '@eam-js/components/notification';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { ScrumIssue } from './scrum-layout';
import {
  MOCK_SCRUM_ASSIGNEES,
  MOCK_SCRUM_ISSUES,
  MOCK_SCRUM_WORKFLOW,
  MOCK_SPRINTS,
} from './scrum-mock';
import { SprintBoard } from './sprint-board';
import { ViewProjectStore } from './view-project-store';

/**
 * Board of the active sprint of a Scrum project. Moving a card changes the
 * workflow state of its issue. Shows mock data until the view is attached to
 * the API.
 */
@Component({
  selector: 'project-sprint-board',
  imports: [TranslocoDirective, NotificationBox, SprintBoard],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewSprint'">
      <vx-notification-box class="mb-2" type="info">
        {{ t('sampleData') }}
      </vx-notification-box>

      @if (sprint(); as sprint) {
        <sprint-board
          class="min-h-0 flex-1"
          [assigneeNames]="assigneeNames"
          [issues]="issues()"
          [projectSlug]="projectSlug()"
          [sprint]="sprint"
          [workflow]="workflow"
          (moved)="onMoved($event)"
        />
      } @else {
        <vx-notification-box type="info">
          {{ t('noActiveSprint') }}
        </vx-notification-box>
      }
    </ng-container>
  `,
  host: {
    class: 'flex flex-col h-full',
  },
})
export class ProjectSprintBoard {
  private readonly projectQuery = inject(ViewProjectStore).projectQuery;

  protected readonly projectSlug = computed(
    () => this.projectQuery.data()?.slug ?? ''
  );
  protected readonly workflow = MOCK_SCRUM_WORKFLOW;
  protected readonly assigneeNames = new Map(
    Object.entries(MOCK_SCRUM_ASSIGNEES)
  );
  protected readonly sprint = signal(
    MOCK_SPRINTS.find(sprint => sprint.state === 'ACTIVE')
  );

  private readonly allIssues = signal(MOCK_SCRUM_ISSUES);

  protected readonly issues = computed(() =>
    this.allIssues().filter(issue => issue.sprintId === this.sprint()?.id)
  );

  protected onMoved(move: BoardMove<ScrumIssue>) {
    // Cards are ordered by the board; only the workflow state is saved.
    if (move.from.columnId === move.to.columnId) {
      return;
    }
    this.allIssues.update(issues =>
      issues.map(issue =>
        issue.id === move.item.id
          ? { ...issue, workflowStateId: move.to.columnId }
          : issue
      )
    );
  }
}
