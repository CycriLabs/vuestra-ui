import {
  LogicFn,
  MAX_DATE,
  maxDateError,
  metadata,
  MIN_DATE,
  minDateError,
  PathKind,
  SchemaPath,
  SchemaPathRules,
  validate,
} from '@angular/forms/signals';
import { DateRange } from './date-utils';

type DateRangePath<TPathKind extends PathKind> = SchemaPath<
  DateRange | null,
  SchemaPathRules.Supported,
  TPathKind
>;

/** Options of the range rules, like those of `minDate()`. */
export interface DateRangeLimitConfig<
  TPathKind extends PathKind = PathKind.Root,
> {
  /** A user-facing message for the error. */
  message?: string | LogicFn<DateRange | null, string, TPathKind>;
  /** Applies the rule only while it returns `true`. */
  when?: LogicFn<DateRange | null, boolean, TPathKind>;
}

type DateLimit<TPathKind extends PathKind> =
  | Date
  | LogicFn<DateRange | null, Date | undefined, TPathKind>;

/**
 * Requires the start of a date range to be on or after the given day, like
 * `minDate()` of `@angular/forms/signals` does for a single date.
 *
 * Sets the `MIN_DATE` metadata, which `vx-date-range-picker` reads from the
 * bound field to disable the earlier days. The error is a `minDate` error, so
 * `vx-form-field` shows its generic message.
 */
export function minDateRange<TPathKind extends PathKind = PathKind.Root>(
  path: DateRangePath<TPathKind>,
  minDateValue: DateLimit<TPathKind>,
  config?: DateRangeLimitConfig<TPathKind>
): void {
  dateRangeLimit(path, minDateValue, config, 'min');
}

/**
 * Requires the end of a date range to be on or before the given day, like
 * `maxDate()` of `@angular/forms/signals` does for a single date.
 *
 * Sets the `MAX_DATE` metadata for `vx-date-range-picker` and reports a
 * `maxDate` error.
 */
export function maxDateRange<TPathKind extends PathKind = PathKind.Root>(
  path: DateRangePath<TPathKind>,
  maxDateValue: DateLimit<TPathKind>,
  config?: DateRangeLimitConfig<TPathKind>
): void {
  dateRangeLimit(path, maxDateValue, config, 'max');
}

function dateRangeLimit<TPathKind extends PathKind>(
  path: DateRangePath<TPathKind>,
  limitValue: DateLimit<TPathKind>,
  config: DateRangeLimitConfig<TPathKind> | undefined,
  side: 'min' | 'max'
): void {
  const isMin = side === 'min';
  const limitKey = isMin ? MIN_DATE : MAX_DATE;

  metadata(path, limitKey, ctx => {
    if (config?.when && !config.when(ctx)) {
      return undefined;
    }
    return typeof limitValue === 'function' ? limitValue(ctx) : limitValue;
  });
  validate(path, ctx => {
    const range = ctx.value();
    const date = isMin ? range?.start : range?.end;
    const limit = ctx.state.metadata(limitKey)?.();
    if (!date || !limit || Number.isNaN(limit.getTime())) {
      return undefined;
    }
    if (isMin ? date >= limit : date <= limit) {
      return undefined;
    }
    const message =
      typeof config?.message === 'function'
        ? config.message(ctx)
        : config?.message;
    return isMin
      ? minDateError(limit, { message })
      : maxDateError(limit, { message });
  });
}
