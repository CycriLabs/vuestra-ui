import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { BatchSchedule } from '@vuestra/batches/api';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { BatchScheduleActions } from './batch-schedule-actions';

/**
 * The actions of a schedule in a list: edit it, show its executions,
 * execute it now, enable or disable and delete it. Needs the
 * {@link BatchScheduleActions} of the list.
 */
@Component({
  selector: 'batch-schedule-menu',
  imports: [Button, Icon, MenuImports, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'batches.sec-schedules'">
      @let current = schedule();
      <button
        variant="none"
        vx-button
        [attr.aria-label]="t('schedule-actions', { schedule: current.name })"
        [vxMenuTrigger]="scheduleMenu"
      >
        <vx-icon>more_horiz</vx-icon>
      </button>
      <vx-menu #scheduleMenu="ngMenu">
        <ng-template ngMenuContent>
          <button value="edit" vxMenuItem (click)="edit()">
            <vx-icon>edit</vx-icon>
            <span>{{ t('edit') }}</span>
          </button>
          <button value="executions" vxMenuItem (click)="showExecutions()">
            <vx-icon>history</vx-icon>
            <span>{{ t('show-executions') }}</span>
          </button>
          <button value="execute" vxMenuItem (click)="actions.execute(current)">
            <vx-icon>play_arrow</vx-icon>
            <span>{{ t('execute-now') }}</span>
          </button>
          <button value="toggle" vxMenuItem (click)="actions.toggle(current)">
            <vx-icon>{{
              current.enabled ? 'pause_circle' : 'play_circle'
            }}</vx-icon>
            <span>{{ t(current.enabled ? 'disable' : 'enable') }}</span>
          </button>
          <button
            value="delete"
            variant="destructive"
            vxMenuItem
            (click)="actions.delete(current)"
          >
            <vx-icon>delete</vx-icon>
            <span>{{ t('delete') }}</span>
          </button>
        </ng-template>
      </vx-menu>
    </ng-container>
  `,
})
export class BatchScheduleMenu {
  private readonly router = inject(Router);
  protected readonly actions = inject(BatchScheduleActions);

  readonly schedule = input.required<BatchSchedule>();

  protected edit() {
    this.router.navigate(['/batches', 'schedules', this.schedule().id]);
  }

  protected showExecutions() {
    this.router.navigate(['/batches', 'executions'], {
      queryParams: { schedule: this.schedule().id },
    });
  }
}
