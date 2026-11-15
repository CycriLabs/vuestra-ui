import { computed, Signal, signal } from '@angular/core';
import { linkedQueryParam } from '@vuestra/utilities/inject';
import { FilterDefinitions, FilterValues } from './filter-definitions';

export interface FilterStateOptions {
  /**
   * Keeps the values in the query parameters, so they survive reloads and can
   * be linked; defaults are left out of the URL. `true` by default.
   */
  url?: boolean;
  /**
   * Called after a change of the values with the keys of the changed filters,
   * e.g. to show the first page or to clear a filter that depends on another.
   */
  onChange?: (changed: readonly string[]) => void;
}

/** The values of a set of filters; bind it to `vx-filter-bar`. */
export interface FilterState<D extends FilterDefinitions = FilterDefinitions> {
  readonly definitions: D;
  readonly value: Signal<FilterValues<D>>;
  /** Number of filters with a value. */
  readonly activeCount: Signal<number>;
  /** Whether any filter has a value. */
  readonly active: Signal<boolean>;
  /** Changes the given filters and keeps the others. */
  set(change: Partial<FilterValues<D>>): void;
  /** Clears all filters. */
  reset(): void;
}

interface RawValue {
  (): string | null;
  set(value: string | null): void;
}

/**
 * The values of the filters, by default kept in the query parameters. Call in
 * an injection context.
 *
 * @example
 * readonly filters = filterState({
 *   search: searchFilter({ label: 'issues.search' }),
 *   type: multiSelectFilter({ label: 'issues.type', options: () => types }),
 * }, { onChange: () => this.page.set(null) });
 *
 * readonly request = computed(() => toRequest(this.filters.value()));
 */
export function filterState<const D extends FilterDefinitions>(
  definitions: D,
  options: FilterStateOptions = {}
): FilterState<D> {
  const keys = Object.keys(definitions) as (keyof D & string)[];
  // the filters keep the query parameter, or what it would be, and parse it
  // when read, so that missing and cleared parameters give the empty values
  const raw = Object.fromEntries(
    keys.map(key => [
      key,
      options.url === false
        ? signal<string | null>(null)
        : linkedQueryParam<string>(definitions[key].param ?? key),
    ])
  ) as unknown as Record<keyof D, RawValue>;

  const value = computed(
    () =>
      Object.fromEntries(
        keys.map(key => [key, definitions[key].parse(raw[key]())])
      ) as FilterValues<D>
  );
  // a filter is set when its value has a query parameter; invalid
  // parameters give the empty value and don't count
  const activeCount = computed(() => {
    const values = value();
    return keys.filter(
      key => definitions[key].stringify(values[key] as never) !== null
    ).length;
  });

  function apply(change: Partial<Record<keyof D, string | null>>) {
    const changed: string[] = [];
    for (const key of Object.keys(change) as (keyof D & string)[]) {
      const next = change[key] ?? null;
      if (raw[key]() !== next) {
        raw[key].set(next);
        changed.push(key);
      }
    }
    if (changed.length > 0) {
      options.onChange?.(changed);
    }
  }

  return {
    definitions,
    value,
    activeCount,
    active: computed(() => activeCount() > 0),
    set: change =>
      apply(
        Object.fromEntries(
          Object.entries(change).map(([key, next]) => [
            key,
            definitions[key].stringify(next as never),
          ])
        ) as Partial<Record<keyof D, string | null>>
      ),
    reset: () =>
      apply(
        Object.fromEntries(keys.map(key => [key, null])) as Partial<
          Record<keyof D, string | null>
        >
      ),
  };
}
