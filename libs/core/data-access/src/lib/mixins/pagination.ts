import { computed } from '@angular/core';
import { linkedQueryParam } from 'ngxtension/linked-query-param';
import { Constructor } from './base';

export interface PageEvent {
  /** The current page index. */
  pageIndex: number;
  /** Index of the page that was selected previously. */
  previousPageIndex?: number;
  /** The current page size. */
  pageSize: number;
  /** The current total number of items being paged. */
  length: number;
}

export function Pagination<TBase extends Constructor>(Base: TBase) {
  return class extends Base {
    readonly pageSize = linkedQueryParam<number>('pageSize', {
      parse: x => (x ? Number(x) : 10),
    });
    readonly pageIndex = linkedQueryParam<number>('pageIndex', {
      parse: x => (x ? Number(x) : 0),
    });
    readonly offset = computed(() => this.pageIndex() * this.pageSize());

    setPageSize(size: number): void {
      this.pageSize.set(Math.max(1, size));
      this.pageIndex.set(0); // Reset to first page
      this.onPaginationChange?.();
    }

    setPageIndex(index: number): void {
      this.pageIndex.set(Math.max(0, index));
      this.onPaginationChange?.();
    }

    nextPage(): void {
      this.pageIndex.set(this.pageIndex() + 1);
      this.onPaginationChange?.();
    }

    previousPage(): void {
      this.pageIndex.set(Math.max(0, this.pageIndex() - 1));
      this.onPaginationChange?.();
    }

    setPage($event: PageEvent) {
      this.pageSize.set($event.pageSize);
      this.pageIndex.set($event.pageIndex);
    }

    // Hook for subclasses to override
    onPaginationChange?(): void;
  };
}
