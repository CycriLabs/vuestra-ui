import { computed, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { BatchNextExecutionsQueryParams } from '@vuestra/batches/api';
import {
  BATCHES_KEYS,
  BatchSchedulesApiService,
} from '@vuestra/batches/data-access';
import { injectQuery } from '@vuestra/core/http';
import { debounceTime, distinctUntilChanged, lastValueFrom } from 'rxjs';
import { hasQuartzFields, normalizeCron } from './cron';

/** Time to wait after typing before the next executions are asked for. */
export const PREVIEW_DEBOUNCE = 400;

/** The backend's objection to a cron expression, e.g. a day out of range. */
export interface CronObjection {
  cron: string;
  message: string;
}

/**
 * The next executions of a cron expression in a time zone, asked for once
 * typing paused. The backend computing them validates the expression as
 * well, so its objection is passed on to the form. Call in an injection
 * context.
 */
export function injectNextExecutionsPreview(
  source: () => BatchNextExecutionsQueryParams
) {
  const service = inject(BatchSchedulesApiService);
  const current = computed(() => {
    const { cronExpression, timeZone } = source();
    return { cronExpression: normalizeCron(cronExpression), timeZone };
  });
  const params = toSignal(
    toObservable(current).pipe(
      debounceTime(PREVIEW_DEBOUNCE),
      distinctUntilChanged(
        (a, b) =>
          a.cronExpression === b.cronExpression && a.timeZone === b.timeZone
      )
    ),
    { initialValue: null }
  );

  const query = injectQuery(() => {
    const asked = params() ?? { cronExpression: '', timeZone: '' };
    return {
      queryKey: BATCHES_KEYS.nextExecutions(asked),
      queryFn: () => lastValueFrom(service.readNextExecutions(asked)),
      enabled: hasQuartzFields(asked.cronExpression) && !!asked.timeZone,
      retry: false,
    };
  });

  /** While typing or while the backend computes. */
  const loading = computed(() => {
    const asked = params();
    const now = current();
    return (
      !asked ||
      asked.cronExpression !== now.cronExpression ||
      asked.timeZone !== now.timeZone ||
      query.isFetching()
    );
  });

  return {
    dates: computed(() => query.data()?.nextExecutions ?? []),
    loading,
    /**
     * Why there are no dates: `invalid` for an expression the backend
     * rejects or that has too few fields, `failed` if asking failed.
     */
    problem: computed<'invalid' | 'failed' | null>(() => {
      if (!hasQuartzFields(current().cronExpression)) {
        return 'invalid';
      }
      const error = query.error();
      if (loading() || !error) {
        return null;
      }
      return error.status === 400 ? 'invalid' : 'failed';
    }),
    objection: computed<CronObjection | null>(() => {
      const error = query.error();
      const asked = params();
      return error && error.status === 400 && asked
        ? { cron: asked.cronExpression, message: error.message }
        : null;
    }),
  };
}
