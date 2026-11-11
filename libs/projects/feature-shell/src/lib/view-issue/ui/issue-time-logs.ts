import { Component, computed, input } from '@angular/core';
import { CardImports } from '@vuestra/components/card';
import { Progress } from '@vuestra/components/progress';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { formatEstimation } from '@vuestra/projects/ui';
import { TimeLogSummaryDto } from '@vuestra/time-logs/api';

/**
 * Estimated, logged and remaining time of an issue as bars, e.g. "2h 30m".
 * Time is logged from the details panel.
 */
@Component({
  selector: 'issue-time-logs',
  imports: [TranslocoDirective, CardImports, Progress],
  template: `
    <vx-card *transloco="let t; prefix: 'projects.secViewIssue'">
      <vx-card-header>
        <vx-card-title>{{ t('timeLogs') }}</vx-card-title>
      </vx-card-header>
      <vx-card-content class="flex flex-col gap-2">
        <vx-progress
          [label]="t('estimated')"
          [percentage]="estimatedPercentage()"
          [valueLabel]="estimatedLabel()"
        />
        <vx-progress
          [label]="t('logged')"
          [percentage]="loggedPercentage()"
          [type]="estimatedType()"
          [valueLabel]="loggedLabel()"
        />
        <vx-progress
          inverted
          [label]="t('remaining')"
          [percentage]="remainingPercentage()"
          [valueLabel]="remainingLabel()"
        />
      </vx-card-content>
    </vx-card>
  `,
})
export class IssueTimeLogs {
  /**
   * Estimated time in minutes.
   */
  readonly estimated = input<number>();
  readonly logged = input<TimeLogSummaryDto[]>();

  private readonly estimatedMinutes = computed(() => this.estimated() || 0);
  private readonly loggedMinutes = computed(
    () =>
      this.logged()?.reduce(
        (acc, curr) => acc + curr.totalDurationMinutes,
        0
      ) || 0
  );
  private readonly remainingMinutes = computed(() =>
    Math.max(this.estimatedMinutes() - this.loggedMinutes(), 0)
  );
  protected readonly estimatedLabel = computed(() =>
    formatEstimation(this.estimatedMinutes())
  );
  protected readonly loggedLabel = computed(() =>
    formatEstimation(this.loggedMinutes())
  );
  protected readonly remainingLabel = computed(() =>
    formatEstimation(this.remainingMinutes())
  );
  protected readonly estimatedType = computed(() =>
    this.estimatedMinutes() >= this.loggedMinutes() ? 'success' : 'error'
  );
  protected readonly estimatedPercentage = computed(() => {
    const estimated = this.estimatedMinutes();
    if (estimated === 0) {
      return 0;
    }
    if (this.remainingMinutes() === 0) {
      return Math.min(
        100,
        Math.round((this.estimatedMinutes() / this.loggedMinutes()) * 100)
      );
    }
    return 100;
  });
  protected readonly loggedPercentage = computed(() => {
    const estimated = this.estimatedMinutes();
    if (estimated === 0) {
      return 0;
    }
    return Math.min(
      100,
      Math.round((this.loggedMinutes() / this.estimatedMinutes()) * 100)
    );
  });
  protected readonly remainingPercentage = computed(() => {
    const estimated = this.estimatedMinutes();
    if (estimated === 0) {
      return 0;
    }
    return Math.min(
      100,
      Math.round((this.remainingMinutes() / this.estimatedMinutes()) * 100)
    );
  });
}
