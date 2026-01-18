import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { Icon } from '@eam-js/components/icon';
import { Progress } from '@eam-js/components/progress';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { TimeLogSummaryDto } from '@eam-js/time-logs/api';

@Component({
  selector: 'issue-time-logs',
  imports: [TranslocoDirective, Button, CardImports, Icon, Progress],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <eamx-card>
        <eamx-card-header>
          <eamx-card-title>{{ t('timeLogs') }}</eamx-card-title>
          <button
            eamxButton
            size="icon-s"
            variant="none"
            (click)="onAddTimeLog()"
          >
            <eamx-icon size="s">add</eamx-icon>
          </button>
        </eamx-card-header>
        <eamx-card-content>
          <div class="flex flex-col gap-2">
            <eamx-progress
              [label]="t('estimated')"
              [percentage]="estimatedPercentage()"
              [valueLabel]="estimatedHours() + 'h'"
            />
            <eamx-progress
              [label]="t('logged')"
              [percentage]="loggedPercentage()"
              [type]="estimatedType()"
              [valueLabel]="loggedHours() + 'h'"
            />
            <eamx-progress
              inverted
              [label]="t('remaining')"
              [percentage]="remainingPercentage()"
              [valueLabel]="remainingHours() + 'h'"
            />
          </div>
        </eamx-card-content>
      </eamx-card>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssueTimeLogs {
  /**
   * Estimated time in minutes.
   */
  readonly estimated = input<number>();
  readonly logged = input<TimeLogSummaryDto[]>();

  readonly addTimeLog = output<void>();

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
  protected readonly estimatedHours = computed(() =>
    Number.parseFloat((this.estimatedMinutes() / 60).toFixed(2))
  );
  protected readonly loggedHours = computed(() =>
    Number.parseFloat((this.loggedMinutes() / 60).toFixed(2))
  );
  protected readonly remainingHours = computed(() =>
    Number.parseFloat((this.remainingMinutes() / 60).toFixed(2))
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

  onAddTimeLog() {
    this.addTimeLog.emit();
  }
}
