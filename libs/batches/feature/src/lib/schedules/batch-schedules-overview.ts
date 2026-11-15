import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import {
  BATCHES_KEYS,
  BatchJobsApiService,
} from '@vuestra/batches/data-access';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Select } from '@vuestra/components/select';
import { injectQuery, QueryClient } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { linkedQueryParam } from '@vuestra/utilities/inject';
import { lastValueFrom } from 'rxjs';
import { BatchScheduleList } from './batch-schedule-list';

/** Names of the query parameters of the schedules. */
export const SCHEDULES_PARAMS = { job: 'job', enabled: 'enabled' } as const;

type EnabledFilter = 'true' | 'false';

/**
 * The schedules of all jobs, filtered by job and by whether they are
 * enabled; the filters are kept in the URL, so the schedules of a job can be
 * linked.
 */
@Component({
  selector: 'batch-schedules-overview',
  imports: [
    BatchScheduleList,
    Button,
    CardImports,
    FeatureShellActions,
    FormFieldImports,
    Icon,
    RouterLink,
    Select,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'batches.sec-schedules'">
      <ng-container *vxShellActions>
        <a
          vx-button
          [queryParams]="{ job: jobName() }"
          [routerLink]="['/batches', 'schedules', 'new']"
        >
          <vx-icon>add</vx-icon> {{ t('new') }}
        </a>
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('refresh')"
          (click)="reload()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
      </ng-container>

      <vx-card class="gap-4" role="region" [attr.aria-label]="t('schedules')">
        <vx-card-content>
          <form
            class="grid grid-cols-1 items-start gap-3 sm:grid-cols-2 lg:grid-cols-3"
            role="search"
            [attr.aria-label]="t('filters')"
            (submit)="$event.preventDefault()"
          >
            <vx-form-field>
              <label for="batch-schedule-filter-job" vxLabel>
                {{ t('job') }}
              </label>
              <vx-select
                bindLabel="displayName"
                bindValue="jobName"
                id="batch-schedule-filter-job"
                [ariaLabel]="t('job')"
                [items]="jobs()"
                [loading]="jobsQuery.isLoading()"
                [placeholder]="t('any-job')"
                [value]="jobName()"
                (valueChange)="onJob($event)"
              />
            </vx-form-field>
            <vx-form-field>
              <label for="batch-schedule-filter-enabled" vxLabel>
                {{ t('state') }}
              </label>
              <vx-select
                bindLabel="label"
                bindValue="value"
                id="batch-schedule-filter-enabled"
                [ariaLabel]="t('state')"
                [items]="states()"
                [placeholder]="t('any-state')"
                [searchable]="false"
                [value]="enabledFilter()"
                (valueChange)="onEnabled($event)"
              />
            </vx-form-field>
          </form>
        </vx-card-content>
        <batch-schedule-list [enabled]="enabled()" [jobName]="jobName()" />
      </vx-card>
    </ng-container>
  `,
})
export class BatchSchedulesOverview {
  private readonly transloco = inject(TranslocoService);
  private readonly queryClient = inject(QueryClient);
  private readonly jobsService = inject(BatchJobsApiService);
  private readonly lang = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });

  // set(null) removes a parameter, but leaves null in the signal
  private readonly job = linkedQueryParam<string | null>(SCHEDULES_PARAMS.job);
  private readonly enabledParam = linkedQueryParam<EnabledFilter | null>(
    SCHEDULES_PARAMS.enabled,
    {
      parse: value => (value === 'true' || value === 'false' ? value : null),
    }
  );

  protected readonly jobName = computed(() => this.job() || null);
  protected readonly enabledFilter = computed(
    () => this.enabledParam() ?? null
  );
  protected readonly enabled = computed(() => {
    const enabled = this.enabledParam();
    return enabled ? enabled === 'true' : null;
  });

  protected readonly jobsQuery = injectQuery(() => ({
    queryKey: BATCHES_KEYS.jobs(),
    queryFn: () => lastValueFrom(this.jobsService.read()),
  }));
  protected readonly jobs = computed(() => this.jobsQuery.data()?.data ?? []);

  protected readonly states = computed(() => {
    // translated again when the language changes
    this.lang();
    return (['true', 'false'] as const).map(value => ({
      value,
      label: this.transloco.translate(
        `batches.sec-schedules.${value === 'true' ? 'enabled' : 'disabled'}`
      ),
    }));
  });

  protected onJob(jobName: unknown) {
    this.job.set((jobName as string | null) || null);
  }

  protected onEnabled(enabled: unknown) {
    this.enabledParam.set((enabled as EnabledFilter | null) || null);
  }

  protected reload() {
    this.queryClient.invalidateQueries({
      queryKey: BATCHES_KEYS.schedules(),
    });
    this.queryClient.invalidateQueries({ queryKey: BATCHES_KEYS.jobs() });
  }
}
