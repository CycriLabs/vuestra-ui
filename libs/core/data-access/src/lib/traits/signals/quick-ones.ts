import {
  patchState,
  signalStoreFeature,
  withMethods,
  withState,
} from '@ngrx/signals';

// TODO: replace all of this with better approaches

export function withDateRangeFilter() {
  return signalStoreFeature(
    withState(() => ({
      range: {
        start: new Date(2025, 0, 1, 0, 0, 0, 0),
        end: new Date(2025, 2, 31, 23, 59, 59, 999),
      },
    })),
    withMethods(store => ({
      setRange: (start: Date, end: Date) =>
        patchState(store, () => ({ range: { start, end } })),
    }))
  );
}

export function withPagination() {
  return signalStoreFeature(
    withState(() => ({
      pageSize: 10,
      pageIndex: 0,
    })),
    withMethods(store => ({
      setPage: ({
        pageSize,
        pageIndex,
      }: {
        pageSize: number;
        pageIndex: number;
      }) => patchState(store, () => ({ pageSize, pageIndex })),
      setPageSize: (pageSize: number) =>
        patchState(store, () => ({ pageSize })),
      setPageIndex: (pageIndex: number) =>
        patchState(store, () => ({ pageIndex })),
    }))
  );
}
