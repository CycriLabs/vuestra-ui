import { Component, computed, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { Progress } from '@vuestra/components/progress';
import { Tag } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { DateFormatOptions } from '@vuestra/core/l10n';
import { formatEstimation, SprintEndTag } from '@vuestra/projects/ui';
import { ProjectScrumStore } from './project-scrum-store';
import { ProjectSprintActions } from './project-sprint-actions';
import { ViewProjectStore } from './view-project-store';
import { remainingDays, sprintProgress } from './scrum-layout';

/**
 * The active sprint of a Scrum project with its dates and the done vs.
 * committed estimation; nothing without an active sprint. Needs the
 * {@link ProjectScrumStore} and {@link ProjectSprintActions}.
 */
@Component({
  selector: 'project-sprint-card',
  imports: [
    TranslocoDirective,
    Button,
    CardImports,
    DateTimeDisplayComponent,
    Progress,
    Tag,
    SprintEndTag,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewProject'">
      @if (activeSprint(); as sprint) {
        <vx-card>
          <vx-card-header>
            <vx-card-title>
              <span class="flex flex-wrap items-center gap-2">
                {{ sprint.name }}
                <vx-tag variant="success">{{ t('active') }}</vx-tag>
                <sprint-end-tag [remainingDays]="sprintDaysLeft()" />
              </span>
            </vx-card-title>
            <vx-card-subtitle>
              @if (sprint.startDate && sprint.endDate) {
                <span class="inline-flex gap-1">
                  <vx-date-time
                    class="inline"
                    [date]="sprint.startDate"
                    [options]="dateOptions"
                  />
                  –
                  <vx-date-time
                    class="inline"
                    [date]="sprint.endDate"
                    [options]="dateOptions"
                  />
                </span>
              }
            </vx-card-subtitle>
            @if (canEdit()) {
              <button
                size="sm"
                variant="outline"
                vx-button
                (click)="sprintActions.openCompleteDialog(sprint)"
              >
                {{ t('completeSprint') }}
              </button>
            }
          </vx-card-header>
          <vx-card-content>
            <vx-progress
              size="s"
              type="success"
              [label]="t('sprintProgress')"
              [percentage]="sprintPercentage()"
              [valueLabel]="t('sprintDone', sprintEstimations())"
            />
          </vx-card-content>
        </vx-card>
      }
    </ng-container>
  `,
  // without an active sprint, the empty host would add a gap in the column
  host: { class: 'contents' },
})
export class ProjectSprintCard {
  private readonly scrumStore = inject(ProjectScrumStore);
  protected readonly canEdit = inject(ViewProjectStore).canEdit;
  protected readonly sprintActions = inject(ProjectSprintActions);

  protected readonly dateOptions: DateFormatOptions = { dateStyle: 'medium' };
  private readonly today = new Date();

  protected readonly activeSprint = this.scrumStore.activeSprint;
  protected readonly sprintDaysLeft = computed(() => {
    const sprint = this.activeSprint();
    return sprint ? remainingDays(sprint, this.today) : null;
  });
  private readonly sprintProgress = computed(() =>
    sprintProgress(
      this.scrumStore.activeSprintIssues(),
      this.scrumStore.doneStateIds()
    )
  );
  protected readonly sprintPercentage = computed(() => {
    const { done, committed } = this.sprintProgress();
    return committed > 0 ? Math.round((done / committed) * 100) : 0;
  });
  protected readonly sprintEstimations = computed(() => {
    const { done, committed } = this.sprintProgress();
    return {
      done: formatEstimation(done),
      committed: formatEstimation(committed),
    };
  });
}
