import {
  patchState,
  signalStoreFeature,
  withMethods,
  withState,
} from '@ngrx/signals';
import { endOfQuarter, startOfQuarter } from 'date-fns';

// TODO: replace all of this with better approaches

export function withDateRangeFilter() {
  return signalStoreFeature(
    withState(() => ({
      range: {
        start: startOfQuarter(new Date()),
        end: endOfQuarter(new Date()),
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
