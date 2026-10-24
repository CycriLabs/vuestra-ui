import { Component, computed, inject, signal } from '@angular/core';
import { NotificationBox } from '@eam-js/components/notification';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { BacklogSections } from './backlog-sections';
import {
  MOCK_SCRUM_ASSIGNEES,
  MOCK_SCRUM_ISSUES,
  MOCK_SPRINTS,
} from './scrum-mock';
import { applyBacklogMove, BacklogMove, backlogSections } from './scrum-layout';
import { ViewProjectStore } from './view-project-store';

/**
 * Backlog of a Scrum project: the active and planned sprints above the
 * backlog. Issues are reordered and planned by drag & drop. Shows mock data
 * until the view is attached to the API.
 */
@Component({
  selector: 'project-backlog',
  imports: [TranslocoDirective, BacklogSections, NotificationBox],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewBacklog'">
      <vx-notification-box class="mb-2" type="info">
        {{ t('sampleData') }}
      </vx-notification-box>

      <backlog-sections
        [assigneeNames]="assigneeNames"
        [projectSlug]="projectSlug()"
        [sections]="sections()"
        (moved)="onMoved($event)"
      />
    </ng-container>
  `,
})
export class ProjectBacklog {
  private readonly projectQuery = inject(ViewProjectStore).projectQuery;

  protected readonly projectSlug = computed(
    () => this.projectQuery.data()?.slug ?? ''
  );
  protected readonly assigneeNames = new Map(
    Object.entries(MOCK_SCRUM_ASSIGNEES)
  );

  private readonly issues = signal(MOCK_SCRUM_ISSUES);

  protected readonly sections = computed(() =>
    backlogSections(MOCK_SPRINTS, this.issues())
  );

  protected onMoved(move: BacklogMove) {
    this.issues.update(issues => applyBacklogMove(issues, move));
  }
}
