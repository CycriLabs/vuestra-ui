import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BatchExecutionDetails } from '@vuestra/batches/api';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@vuestra/components/attribute-list';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { TranslocoDirective, TranslocoPipe } from '@vuestra/core/i18n';
import { BatchDurationPipe } from '../shared';

/**
 * Job, origin, times and exit status of an execution, with links to its job,
 * its schedule, the executions of the schedule and the execution it
 * restarted.
 */
@Component({
  selector: 'batch-execution-overview',
  imports: [
    AttributeComponent,
    AttributeListComponent,
    BatchDurationPipe,
    DateTimeDisplayComponent,
    RouterLink,
    TranslocoDirective,
    TranslocoPipe,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'batches.sec-execution-detail'">
      @let execution = details();
      <vx-attribute-list class="text-sm">
        <vx-attribute [key]="t('job')">
          <a
            class="hover:underline"
            [routerLink]="['/batches', 'jobs', execution.jobName]"
          >
            {{ execution.jobDisplayName }}
          </a>
        </vx-attribute>
        <vx-attribute [key]="t('execution-id')">
          <span class="tabular-nums">#{{ execution.executionId }}</span>
        </vx-attribute>
        <vx-attribute [key]="t('source')">
          <div class="flex flex-col gap-0.5">
            <span>
              @if (execution.source) {
                {{ 'batches.sources.' + execution.source | transloco }}
              } @else {
                {{ t('unknown-source') }}
              }
              @if (execution.startedBy) {
                · {{ t('started-by', { user: execution.startedBy }) }}
              }
            </span>
            @if (execution.scheduleId) {
              <span>
                @if (execution.scheduleName) {
                  {{ t('schedule-label') }}
                  <a
                    class="hover:underline"
                    [routerLink]="[
                      '/batches',
                      'schedules',
                      execution.scheduleId,
                    ]"
                  >
                    {{ execution.scheduleName }}
                  </a>
                } @else {
                  {{ t('schedule', { schedule: t('deleted-schedule') }) }}
                }
                ·
                <a
                  class="hover:underline"
                  [queryParams]="{ schedule: execution.scheduleId }"
                  [routerLink]="['/batches', 'executions']"
                >
                  {{ t('schedule-executions') }}
                </a>
              </span>
            }
          </div>
        </vx-attribute>
        <vx-attribute [key]="t('requested')">
          <vx-date-time [date]="execution.createTime" />
        </vx-attribute>
        <vx-attribute [key]="t('start')">
          @if (execution.startTime) {
            <vx-date-time [date]="execution.startTime" />
          } @else {
            –
          }
        </vx-attribute>
        <vx-attribute [key]="t('end')">
          @if (execution.endTime) {
            <vx-date-time [date]="execution.endTime" />
          } @else {
            –
          }
        </vx-attribute>
        <vx-attribute [key]="t('duration')">
          {{ (execution.durationMillis | batchDuration) || '–' }}
        </vx-attribute>
        <vx-attribute [key]="t('exit-status')">
          <code class="text-xs">{{ execution.exitStatus ?? '–' }}</code>
        </vx-attribute>
        @if (execution.restartedExecutionId) {
          <vx-attribute [key]="t('restart-of')">
            <a
              class="hover:underline"
              [routerLink]="[
                '/batches',
                'executions',
                execution.restartedExecutionId,
              ]"
            >
              #{{ execution.restartedExecutionId }}
            </a>
          </vx-attribute>
        }
      </vx-attribute-list>
    </ng-container>
  `,
  host: { class: 'block' },
})
export class BatchExecutionOverview {
  readonly details = input.required<BatchExecutionDetails>();
}
