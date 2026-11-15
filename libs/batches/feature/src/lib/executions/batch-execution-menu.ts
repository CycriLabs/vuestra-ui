import { Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { BatchExecution, isBatchExecutionRunning } from '@vuestra/batches/api';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { BatchExecutionActions } from './batch-execution-actions';

/**
 * The actions of an execution in a list: open it, stop it while it runs and
 * restart it after it failed or was stopped. The backend rejects a restart of
 * an execution that is not the newest of its job instance. Needs the
 * {@link BatchExecutionActions} of the list.
 */
@Component({
  selector: 'batch-execution-menu',
  imports: [Button, Icon, MenuImports, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'batches.sec-executions'">
      <button
        variant="none"
        vx-button
        [attr.aria-label]="
          t('execution-actions', { id: execution().executionId })
        "
        [vxMenuTrigger]="executionMenu"
      >
        <vx-icon>more_horiz</vx-icon>
      </button>
      <vx-menu #executionMenu="ngMenu">
        <ng-template ngMenuContent>
          <button value="details" vxMenuItem (click)="open()">
            <vx-icon>info</vx-icon>
            <span>{{ t('show-details') }}</span>
          </button>
          @if (stoppable()) {
            <button
              value="stop"
              variant="destructive"
              vxMenuItem
              (click)="actions.stop(execution())"
            >
              <vx-icon>stop_circle</vx-icon>
              <span>{{ t('stop') }}</span>
            </button>
          }
          @if (restartable()) {
            <button
              value="restart"
              vxMenuItem
              (click)="actions.restart(execution())"
            >
              <vx-icon>replay</vx-icon>
              <span>{{ t('restart') }}</span>
            </button>
          }
        </ng-template>
      </vx-menu>
    </ng-container>
  `,
})
export class BatchExecutionMenu {
  private readonly router = inject(Router);
  protected readonly actions = inject(BatchExecutionActions);

  readonly execution = input.required<BatchExecution>();

  protected readonly stoppable = computed(() => {
    const { status } = this.execution();
    return isBatchExecutionRunning(status) && status !== 'STOPPING';
  });
  protected readonly restartable = computed(() => {
    const { status } = this.execution();
    return status === 'FAILED' || status === 'STOPPED';
  });

  protected open() {
    this.router.navigate([
      '/batches',
      'executions',
      this.execution().executionId,
    ]);
  }
}
