import {
  booleanAttribute,
  Component,
  computed,
  input,
  linkedSignal,
  numberAttribute,
  output,
} from '@angular/core';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { Button } from '../button';
import { Icon } from '../icon';
import { Select } from '../select';

export type PaginatorSize = 'sm' | 'md' | 'lg';

/**
 * Change event object that is emitted when the user selects a
 * different page size or navigates to another page.
 */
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

@Component({
  selector: 'vx-paginator',
  imports: [Button, Icon, Select, TranslocoPipe],
  template: `
    <nav
      role="navigation"
      [attr.aria-label]="'paginator.label' | transloco"
      [class]="containerClasses()"
    >
      @if (showPageSizeSelector() || showPageInfo()) {
        <!-- wraps only if the buttons do not fit beside the narrowest texts -->
        <div
          class="flex max-w-max grow basis-[min-content] items-center gap-(--paginator-gap)"
        >
          <!-- Page size selector -->
          @if (showPageSizeSelector()) {
            <div [class]="pageSizeClasses()">
              <span aria-hidden="true">
                {{ 'paginator.rowsPerPage' | transloco }}:
              </span>
              <vx-select
                class="w-24"
                [ariaLabel]="'paginator.rowsPerPage' | transloco"
                [clearable]="false"
                [disabled]="disabled()"
                [items]="pageSizeOptions()"
                [searchable]="false"
                [size]="controlSize()"
                [value]="calculatedPageSize()"
                (valueChange)="onPageSizeChange($event)"
              />
            </div>
          }

          @if (showPageInfo()) {
            <div aria-live="polite" [class]="pageInfoClasses()">
              <span class="font-medium">
                {{
                  (range().start ? 'paginator.range' : 'paginator.emptyRange')
                    | transloco: range()
                }}
              </span>
            </div>
          }
        </div>
      }

      <div
        class="flex flex-wrap items-center justify-end gap-(--paginator-gap)"
      >
        <!-- First page button -->
        @if (!simpleMode() && showFirstLastButtons()) {
          <button
            type="button"
            variant="outline"
            vxButton
            [attr.aria-label]="'paginator.firstPage' | transloco"
            [disabled]="isFirstPage()"
            [size]="controlSize()"
            (click)="goToFirstPage()"
          >
            <vx-icon>first_page</vx-icon>
          </button>
        }

        <!-- Previous page button -->
        @if (!simpleMode()) {
          <button
            type="button"
            variant="outline"
            vxButton
            [attr.aria-label]="'paginator.previousPage' | transloco"
            [disabled]="isFirstPage()"
            [size]="controlSize()"
            (click)="goToPreviousPage()"
          >
            <vx-icon>chevron_left</vx-icon>
          </button>
        }

        <!-- Page number buttons -->
        @if (showPageNumbers() || simpleMode()) {
          @for (page of visiblePages(); track page) {
            @if (page === '...') {
              <span [class]="ellipsisClasses()">...</span>
            } @else {
              <button
                type="button"
                vxButton
                [attr.aria-current]="isCurrentPage(page) ? 'page' : null"
                [attr.aria-label]="'paginator.page' | transloco: { page }"
                [disabled]="disabled()"
                [size]="controlSize()"
                [variant]="isCurrentPage(page) ? 'default' : 'outline'"
                (click)="goToPage(+page)"
              >
                {{ page }}
              </button>
            }
          }
        }

        <!-- Page info (only shown when not showing page numbers) -->
        @if (!showPageNumbers() && !simpleMode() && showPageInfo()) {
          <div aria-live="polite" [class]="pageInfoClasses()">
            <span class="font-medium">
              {{
                'paginator.pageOf'
                  | transloco
                    : { page: currentPage(), count: computedTotalPages() }
              }}
            </span>
          </div>
        }

        <!-- Next page button -->
        @if (!simpleMode()) {
          <button
            type="button"
            variant="outline"
            vxButton
            [attr.aria-label]="'paginator.nextPage' | transloco"
            [disabled]="isLastPage()"
            [size]="controlSize()"
            (click)="goToNextPage()"
          >
            <vx-icon>chevron_right</vx-icon>
          </button>
        }

        <!-- Last page button -->
        @if (!simpleMode() && showFirstLastButtons()) {
          <button
            type="button"
            variant="outline"
            vxButton
            [attr.aria-label]="'paginator.lastPage' | transloco"
            [disabled]="isLastPage()"
            [size]="controlSize()"
            (click)="goToLastPage()"
          >
            <vx-icon>last_page</vx-icon>
          </button>
        }
      </div>
    </nav>
  `,
})
export class Paginator {
  /**
   * The current page number (1-based index).
   */
  readonly currentPage = input.required({ transform: numberAttribute });

  /**
   * The total number of items across all pages.
   * When provided with pageSize, totalPages will be calculated automatically.
   */
  readonly totalItems = input.required<number>();

  /**
   * Alignment of the paginator within its container.
   */
  readonly align = input<'start' | 'center' | 'end'>('start');

  /**
   * Whether to show first and last page buttons.
   */
  readonly showFirstLastButtons = input(false, { transform: booleanAttribute });

  /**
   * Whether to show page information (current page / total pages).
   * Only shown when page numbers are not displayed.
   */
  readonly showPageInfo = input(true, { transform: booleanAttribute });

  /**
   * Whether to show clickable page number buttons.
   */
  readonly showPageNumbers = input(false, { transform: booleanAttribute });

  /**
   * Maximum number of page buttons to show at once.
   * Shows first, last, current, and adjacent pages with ellipsis for skipped ranges.
   */
  readonly maxPageButtons = input(7, { transform: numberAttribute });

  /**
   * Simple mode: only shows page number buttons without prev/next navigation.
   * Automatically enables showPageNumbers.
   */
  readonly simpleMode = input(false, { transform: booleanAttribute });

  /**
   * Whether to show the page size selector dropdown.
   */
  readonly showPageSizeSelector = input(false, {
    transform: booleanAttribute,
  });

  /**
   * The current page size (rows per page).
   * When used with totalItems, determines how many pages to show.
   */
  readonly pageSize = input(25, { transform: numberAttribute });

  /**
   * Available page size options for the dropdown.
   */
  readonly pageSizeOptions = input<number[]>([10, 25, 50, 100]);

  /**
   * The size of the paginator buttons.
   */
  readonly size = input<PaginatorSize>('md');

  /**
   * Whether the paginator is disabled.
   */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * Event emitted when the page changes.
   * Emits the new page number (1-based index).
   */
  readonly page = output<PageEvent>();

  /**
   * Computed total pages - either from direct input or calculated from totalItems/pageSize
   */
  protected readonly computedTotalPages = computed(() => {
    const items = this.totalItems();
    const size = this.calculatedPageSize();

    if (items !== undefined && size !== undefined && size > 0) {
      return Math.ceil(items / size);
    }

    return 1; // Default to 1 page if nothing is configured
  });

  protected readonly calculatedPageSize = linkedSignal({
    source: this.pageSize,
    computation: size => size,
  });

  protected readonly isFirstPage = computed(
    () => this.currentPage() <= 1 || this.disabled()
  );

  protected readonly isLastPage = computed(
    () => this.currentPage() >= this.computedTotalPages() || this.disabled()
  );

  /** The 1-based numbers of the shown items; `start` is 0 if there are none. */
  protected readonly range = computed(() => {
    if (this.totalItems() == 0 || this.calculatedPageSize() == 0) {
      return { start: 0, end: 0, total: this.totalItems() };
    }

    const length = Math.max(this.totalItems(), 0);
    const startIndex = (this.currentPage() - 1) * this.calculatedPageSize();

    // If the start index exceeds the list length, do not try and fix the end index to the end.
    const endIndex =
      startIndex < length
        ? Math.min(startIndex + this.calculatedPageSize(), length)
        : startIndex + this.calculatedPageSize();

    return { start: startIndex + 1, end: endIndex, total: length };
  });

  protected readonly controlSize = computed(() => {
    const sizeMap = {
      sm: 'sm' as const,
      md: 'default' as const,
      lg: 'lg' as const,
    };
    return sizeMap[this.size()];
  });

  protected readonly containerClasses = computed(() => {
    const classes = [
      'vx-paginator',
      'flex',
      'flex-wrap',
      'items-center',
      'gap-(--paginator-gap)',
    ];
    switch (this.align()) {
      case 'start':
        classes.push('justify-start');
        break;
      case 'center':
        classes.push('justify-center');
        break;
      case 'end':
        classes.push('justify-end');
        break;
    }
    return classes.join(' ');
  });

  protected readonly pageInfoClasses = computed(() => {
    const classes = [
      'flex',
      'items-center',
      'gap-1.5',
      'px-3',
      'text-(length:--paginator-font-size)',
      'select-none',
    ];
    return classes.join(' ');
  });

  protected readonly pageSizeClasses = computed(() => {
    const classes = [
      'flex',
      'items-center',
      'gap-2',
      'text-(length:--paginator-font-size)',
      'mr-4',
      'select-none',
    ];
    return classes.join(' ');
  });

  protected readonly ellipsisClasses = computed(() => {
    const classes = [
      'px-2',
      'text-(length:--paginator-font-size)',
      'select-none',
    ];
    return classes.join(' ');
  });

  /**
   * Computes which page numbers to display based on current page and total pages.
   * Uses smart algorithm to show first, last, current, and adjacent pages with ellipsis.
   */
  protected readonly visiblePages = computed(() => {
    const current = this.currentPage();
    const total = this.computedTotalPages();
    const max = this.maxPageButtons();

    if (total <= max) {
      // Show all pages if total is less than max
      return Array.from({ length: total }, (_, i) => (i + 1).toString());
    }

    const pages: string[] = [];

    // Calculate the range of pages to show around the current page
    const leftSiblingIndex = Math.max(current - 1, 1);
    const rightSiblingIndex = Math.min(current + 1, total);

    const shouldShowLeftEllipsis = leftSiblingIndex > 2;
    const shouldShowRightEllipsis = rightSiblingIndex < total - 1;

    // Always show first page
    pages.push('1');

    // Add left ellipsis or fill the gap
    if (shouldShowLeftEllipsis) {
      pages.push('...');
    }

    // Show current page and siblings (but not if they're 1 or total)
    for (let i = leftSiblingIndex; i <= rightSiblingIndex; i++) {
      if (i > 1 && i < total) {
        pages.push(i.toString());
      }
    }

    // Add right ellipsis or fill the gap
    if (shouldShowRightEllipsis) {
      pages.push('...');
    }

    // Always show last page (if it's different from first page)
    if (total > 1) {
      pages.push(total.toString());
    }

    return pages;
  });

  goToFirstPage(): void {
    if (!this.isFirstPage()) {
      this.page.emit({
        pageIndex: 1,
        length: this.totalItems(),
        pageSize: this.calculatedPageSize(),
        previousPageIndex: this.currentPage(),
      });
    }
  }

  goToPreviousPage(): void {
    if (!this.isFirstPage()) {
      this.page.emit({
        pageIndex: this.currentPage() - 1,
        length: this.totalItems(),
        pageSize: this.calculatedPageSize(),
        previousPageIndex: this.currentPage(),
      });
    }
  }

  goToNextPage(): void {
    if (!this.isLastPage()) {
      this.page.emit({
        pageIndex: this.currentPage() + 1,
        length: this.totalItems(),
        pageSize: this.calculatedPageSize(),
        previousPageIndex: this.currentPage(),
      });
    }
  }

  goToLastPage(): void {
    if (!this.isLastPage()) {
      this.page.emit({
        pageIndex: this.computedTotalPages(),
        length: this.totalItems(),
        pageSize: this.calculatedPageSize(),
        previousPageIndex: this.currentPage(),
      });
    }
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.computedTotalPages() && !this.disabled()) {
      this.page.emit({
        pageIndex: page,
        length: this.totalItems(),
        pageSize: this.calculatedPageSize(),
        previousPageIndex: this.currentPage(),
      });
    }
  }

  protected onPageSizeChange(newSize: number | null): void {
    if (newSize === null || newSize === this.calculatedPageSize()) {
      return;
    }
    this.calculatedPageSize.set(newSize);
    this.page.emit({
      pageIndex: 1,
      length: this.totalItems(),
      pageSize: newSize,
      previousPageIndex: this.currentPage(),
    });
  }

  protected isCurrentPage(page: string): boolean {
    return Number(page) === this.currentPage();
  }
}
