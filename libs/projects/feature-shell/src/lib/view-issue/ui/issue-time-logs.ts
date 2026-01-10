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
              percentage="100"
              [label]="t('estimated')"
              [valueLabel]="estimatedHours() + 'h'"
            />
            <eamx-progress
              [label]="t('logged')"
              [percentage]="loggedPercentage()"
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
  protected readonly loggedMinutes = computed(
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
    Math.round(this.estimatedMinutes() / 60)
  );
  protected readonly loggedHours = computed(() =>
    Math.round(this.loggedMinutes() / 60)
  );
  protected readonly remainingHours = computed(() =>
    Math.round(this.remainingMinutes() / 60)
  );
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
