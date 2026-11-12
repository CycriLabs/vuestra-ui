import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BatchExecutionDetails } from '@vuestra/batches/api';
import {
  BATCHES_KEYS,
  BatchExecutionsApiService,
} from '@vuestra/batches/data-access';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@vuestra/components/attribute-list';
import { injectBreadcrumbLabel } from '@vuestra/components/breadcrumb';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { EmptyState } from '@vuestra/components/empty-state';
import {
  FeatureShellActions,
  FeatureShellDescription,
  FeatureShellTags,
  FeatureShellTitle,
} from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { NotificationBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { ApiError, injectQuery, QueryClient } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { injectParams } from '@vuestra/utilities/inject';
import { lastValueFrom } from 'rxjs';
import { PATH_PARAM_EXECUTION_ID } from '../batches-params';
import {
  batchErrorMessage,
  BatchStatusTag,
  refetchWhileRunning,
} from '../shared';
import { BatchExecutionActions } from './batch-execution-actions';
import { BatchExecutionFailure } from './batch-execution-failure';
import { BatchExecutionOverview } from './batch-execution-overview';
import { BatchExecutionStatisticsView } from './batch-execution-statistics';
import { BatchExecutionSteps } from './batch-execution-steps';

/**
 * An execution with its parameters, failure, business statistics and steps.
 * Read again while it is running; it can be stopped while running and
 * restarted after it failed or was stopped.
 */
@Component({
  selector: 'batch-execution-detail',
  imports: [
    AttributeComponent,
    AttributeListComponent,
    BatchExecutionFailure,
    BatchExecutionOverview,
    BatchExecutionStatisticsView,
    BatchExecutionSteps,
    BatchStatusTag,
    Button,
    CardImports,
    EmptyState,
    FeatureShellActions,
    FeatureShellDescription,
    FeatureShellTags,
    FeatureShellTitle,
    Icon,
    LoadingButtonDirective,
    NotificationBox,
    RouterLink,
    SkeletonDirective,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'batches.sec-execution-detail'">
      <ng-container *vxShellTitle>
        <span *vxSkeleton="executionQuery.isLoading(); width: '200px'">
          {{ t('title', { id: executionId() }) }}
        </span>
      </ng-container>

      <ng-container *vxShellActions>
        @if (execution(); as execution) {
          @if (execution.stoppable) {
            <button
              variant="outline"
              vx-button
              [disabled]="actions.stopMutation.isPending()"
              [loading]="actions.stopMutation.isPending()"
              (click)="actions.stop(execution)"
            >
              <vx-icon>stop_circle</vx-icon> {{ t('stop') }}
            </button>
          }
          @if (execution.restartable) {
            <button
              vx-button
              [disabled]="actions.restartMutation.isPending()"
              [loading]="actions.restartMutation.isPending()"
              (click)="actions.restart(execution)"
            >
              <vx-icon>replay</vx-icon> {{ t('restart') }}
            </button>
          }
        }
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('refresh')"
          [disabled]="executionQuery.isFetching()"
          (click)="reload()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
      </ng-container>

      @if (execution(); as execution) {
        <ng-container *vxShellTags>
          <batch-status-tag
            [exitStatus]="execution.exitStatus"
            [status]="execution.status"
          />
        </ng-container>
        <span *vxShellDescription>
          <a
            class="hover:underline"
            [routerLink]="['/batches', 'jobs', execution.jobName]"
          >
            {{ execution.jobDisplayName }}
          </a>
        </span>

        <div class="flex flex-col gap-4">
          <div class="grid gap-4 lg:grid-cols-2">
            <vx-card role="region" [attr.aria-label]="t('overview')">
              <vx-card-header>
                <vx-card-title>{{ t('overview') }}</vx-card-title>
              </vx-card-header>
              <vx-card-content>
                <batch-execution-overview [details]="execution" />
              </vx-card-content>
            </vx-card>

            <vx-card role="region" [attr.aria-label]="t('parameters')">
              <vx-card-header>
                <vx-card-title>{{ t('parameters') }}</vx-card-title>
              </vx-card-header>
              <vx-card-content>
                @if (parameters().length > 0) {
                  <vx-attribute-list class="text-sm">
                    @for (parameter of parameters(); track parameter.name) {
                      <vx-attribute [key]="parameter.name">
                        <code class="text-xs break-all">{{
                          parameter.value
                        }}</code>
                      </vx-attribute>
                    }
                  </vx-attribute-list>
                } @else {
                  <p class="text-muted-foreground text-sm">
                    {{ t('no-parameters') }}
                  </p>
                }
              </vx-card-content>
            </vx-card>
          </div>

          @if (execution.failure) {
            <vx-card role="region" [attr.aria-label]="t('failure')">
              <vx-card-header>
                <vx-card-title>{{ t('failure') }}</vx-card-title>
              </vx-card-header>
              <vx-card-content>
                <batch-execution-failure [failure]="execution.failure" />
              </vx-card-content>
            </vx-card>
          }

          @if (execution.statistics; as statistics) {
            <vx-card role="region" [attr.aria-label]="t('statistics')">
              <vx-card-header>
                <vx-card-title>{{ t('statistics') }}</vx-card-title>
              </vx-card-header>
              <vx-card-content>
                <batch-execution-statistics [statistics]="statistics" />
              </vx-card-content>
            </vx-card>
          }

          <vx-card class="gap-4" role="region" [attr.aria-label]="t('steps')">
            <vx-card-header>
              <vx-card-title>{{ t('steps') }}</vx-card-title>
            </vx-card-header>
            <batch-execution-steps [steps]="execution.steps" />
          </vx-card>
        </div>
      } @else if (executionQuery.isError() || notFound()) {
        @if (notFound()) {
          <vx-empty-state
            icon="search_off"
            [text]="t('not-found-text', { id: executionIdParam() })"
            [title]="t('not-found')"
          />
        } @else {
          <vx-notification-box type="error">
            <div class="flex flex-wrap items-center gap-3">
              <span class="grow">{{
                t('errors.load', { error: error() })
              }}</span>
              <button size="sm" variant="outline" vx-button (click)="reload()">
                {{ t('retry') }}
              </button>
            </div>
          </vx-notification-box>
        }
      }
    </ng-container>
  `,
  providers: [BatchExecutionActions],
})
export class BatchExecutionDetail {
  private readonly transloco = inject(TranslocoService);
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(BatchExecutionsApiService);
  protected readonly actions = inject(BatchExecutionActions);

  protected readonly executionIdParam = injectParams(PATH_PARAM_EXECUTION_ID);
  protected readonly executionId = computed(() => {
    const id = Number(this.executionIdParam());
    return Number.isInteger(id) && id > 0 ? id : null;
  });

  protected readonly executionQuery = injectQuery(() => {
    const executionId = this.executionId() ?? 0;
    return {
      queryKey: BATCHES_KEYS.execution(executionId),
      queryFn: () => lastValueFrom(this.service.readOne(executionId)),
      enabled: executionId > 0,
      // an execution that does not exist won't appear by asking again
      retry: (failures: number, error: ApiError) =>
        error.status !== 404 && failures < 3,
      refetchInterval: refetchWhileRunning(
        (execution: BatchExecutionDetails) => [execution.status]
      ),
    };
  });

  protected readonly execution = computed(() => this.executionQuery.data());
  protected readonly parameters = computed(() =>
    Object.entries(this.execution()?.parameters ?? {})
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => a.name.localeCompare(b.name))
  );
  protected readonly notFound = computed(
    () =>
      this.executionId() === null || this.executionQuery.error()?.status === 404
  );
  protected readonly error = computed(() => {
    const error = this.executionQuery.error();
    return error
      ? batchErrorMessage(error, {
          unreachable: this.transloco.translate('batches.errors.unreachable'),
        })
      : null;
  });

  constructor() {
    injectBreadcrumbLabel(() => {
      const id = this.executionId();
      return id ? `#${id}` : null;
    });
  }

  protected reload() {
    this.queryClient.invalidateQueries({
      queryKey: BATCHES_KEYS.executions(),
    });
  }
}
