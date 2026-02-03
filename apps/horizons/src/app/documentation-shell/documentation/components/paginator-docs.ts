import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Paginator } from '@eam-js/components/paginator';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  selector: 'paginator-docs',
  imports: [DemoComponents, Paginator],
  template: `
    <demo-container>
      <demo-title>Paginator Component</demo-title>
      <demo-description>
        The <code>eamx-paginator</code> component is used to navigate between
        pages of content with support for page numbers, rows per page selector,
        and multiple display modes.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <eamx-paginator
          [currentPage]="basicPage()"
          [totalItems]="100"
          (page)="basicPage.set($event.pageIndex)"
        />
      </demo-section>

      <demo-section
        id="with-first-last-buttons"
        title="With First/Last Buttons"
      >
        <eamx-paginator
          [currentPage]="firstLastPage()"
          [showFirstLastButtons]="true"
          [totalItems]="100"
          (page)="firstLastPage.set($event.pageIndex)"
        />
      </demo-section>

      <demo-section id="with-page-numbers" title="With Page Numbers">
        <eamx-paginator
          [currentPage]="pageNumbersPage()"
          [showPageNumbers]="true"
          [totalItems]="100"
          (page)="pageNumbersPage.set($event.pageIndex)"
        />
      </demo-section>

      <demo-section
        id="with-page-numbers-many"
        title="Page Numbers with Many Pages"
      >
        <eamx-paginator
          [currentPage]="manyPagesPage()"
          [showFirstLastButtons]="true"
          [showPageNumbers]="true"
          [totalItems]="100"
          (page)="manyPagesPage.set($event.pageIndex)"
        />
      </demo-section>

      <demo-section id="simple-mode" title="Simple Mode (Page Numbers Only)">
        <eamx-paginator
          [currentPage]="simplePage()"
          [simpleMode]="true"
          [totalItems]="100"
          (page)="simplePage.set($event.pageIndex)"
        />
      </demo-section>

      <demo-section id="with-page-size" title="With Page Size Selector">
        <div class="flex flex-col gap-4">
          <div class="text-sm">
            Current page size: <strong>{{ currentPageSize() }}</strong> rows per
            page
          </div>
          <eamx-paginator
            [currentPage]="pageSizePage()"
            [pageSize]="currentPageSize()"
            [pageSizeOptions]="[10, 25, 50, 100]"
            [showFirstLastButtons]="true"
            [showPageSizeSelector]="true"
            [totalItems]="100"
            (page)="pageSizePage.set($event.pageIndex)"
          />
        </div>
      </demo-section>

      <demo-section
        id="with-total-items"
        title="With Total Items (Auto-calculated Pages)"
      >
        <div class="flex flex-col gap-4">
          <div class="text-sm">
            Total items: <strong>250</strong>, Page size:
            <strong>{{ itemsPageSize() }}</strong
            >, Calculated pages:
            <strong>{{ Math.ceil(250 / itemsPageSize()) }}</strong>
          </div>
          <eamx-paginator
            [currentPage]="itemsPage()"
            [pageSize]="itemsPageSize()"
            [pageSizeOptions]="[10, 25, 50, 100]"
            [showFirstLastButtons]="true"
            [showPageNumbers]="true"
            [showPageSizeSelector]="true"
            [totalItems]="250"
            (page)="
              itemsPage.set($event.pageIndex);
              itemsPageSize.set($event.pageSize)
            "
          />
        </div>
      </demo-section>

      <demo-section id="full-featured" title="Full Featured">
        <eamx-paginator
          size="md"
          [currentPage]="fullFeaturedPage()"
          [pageSize]="fullPageSize()"
          [pageSizeOptions]="[10, 25, 50, 100]"
          [showFirstLastButtons]="true"
          [showPageNumbers]="true"
          [showPageSizeSelector]="true"
          [totalItems]="100"
          (page)="
            fullFeaturedPage.set($event.pageIndex);
            fullPageSize.set($event.pageSize)
          "
        />
      </demo-section>

      <demo-section id="sizes" title="Sizes">
        <div class="flex flex-col gap-4">
          <div class="flex flex-col gap-2">
            <span class="text-sm font-medium">Small</span>
            <eamx-paginator
              size="sm"
              [currentPage]="smallPage()"
              [showPageNumbers]="true"
              [totalItems]="100"
              (page)="smallPage.set($event.pageIndex)"
            />
          </div>
          <div class="flex flex-col gap-2">
            <span class="text-sm font-medium">Medium (default)</span>
            <eamx-paginator
              size="md"
              [currentPage]="mediumPage()"
              [showPageNumbers]="true"
              [totalItems]="100"
              (page)="mediumPage.set($event.pageIndex)"
            />
          </div>
          <div class="flex flex-col gap-2">
            <span class="text-sm font-medium">Large</span>
            <eamx-paginator
              size="lg"
              [currentPage]="largePage()"
              [showPageNumbers]="true"
              [totalItems]="100"
              (page)="largePage.set($event.pageIndex)"
            />
          </div>
        </div>
      </demo-section>

      <demo-section id="alignments" title="Alignments">
        <div class="flex flex-col gap-4">
          <div class="flex flex-col gap-2">
            <span class="text-sm font-medium">Start</span>
            <eamx-paginator
              align="start"
              [currentPage]="smallPage()"
              [showPageNumbers]="true"
              [totalItems]="100"
              (page)="smallPage.set($event.pageIndex)"
            />
          </div>
          <div class="flex flex-col gap-2">
            <span class="text-sm font-medium">Center</span>
            <eamx-paginator
              align="center"
              [currentPage]="mediumPage()"
              [showPageNumbers]="true"
              [totalItems]="100"
              (page)="mediumPage.set($event.pageIndex)"
            />
          </div>
          <div class="flex flex-col gap-2">
            <span class="text-sm font-medium">End</span>
            <eamx-paginator
              align="end"
              [currentPage]="largePage()"
              [showPageNumbers]="true"
              [totalItems]="100"
              (page)="largePage.set($event.pageIndex)"
            />
          </div>
        </div>
      </demo-section>

      <demo-section id="disabled" title="Disabled State">
        <eamx-paginator
          [currentPage]="5"
          [disabled]="true"
          [showFirstLastButtons]="true"
          [showPageNumbers]="true"
          [totalItems]="100"
        />
      </demo-section>

      <api-docs>
        <h3>Inputs</h3>
        <ul>
          <li>
            <code>currentPage</code>: number (required) - The current page
            number (1-based index)
          </li>
          <li>
            <code>totalPages</code>: number - The total number of pages. Either
            this or <code>totalItems</code> + <code>pageSize</code> is required
          </li>
          <li>
            <code>totalItems</code>: number - The total number of items across
            all pages. When provided with <code>pageSize</code>, the component
            automatically calculates <code>totalPages</code>
          </li>
          <li>
            <code>showFirstLastButtons</code>: boolean - Whether to show first
            and last page buttons (default: false)
          </li>
          <li>
            <code>showPageInfo</code>: boolean - Whether to show page
            information like "1 of 10". Only shown when page numbers are not
            displayed (default: true)
          </li>
          <li>
            <code>showPageNumbers</code>: boolean - Whether to show clickable
            page number buttons (default: false)
          </li>
          <li>
            <code>maxPageButtons</code>: number - Maximum number of page buttons
            to show. Uses smart algorithm with ellipsis (default: 7)
          </li>
          <li>
            <code>simpleMode</code>: boolean - Simple mode shows only page
            number buttons without prev/next navigation (default: false)
          </li>
          <li>
            <code>showPageSizeSelector</code>: boolean - Whether to show the
            rows per page dropdown (default: false)
          </li>
          <li>
            <code>pageSize</code>: number - The current page size (rows per
            page). Used with <code>totalItems</code> to calculate pages
          </li>
          <li>
            <code>pageSizeOptions</code>: number[] - Available page size options
            for the dropdown (default: [10, 25, 50, 100])
          </li>
          <li>
            <code>size</code>: 's' | 'm' | 'l' - The size of the paginator
            buttons (default: 'm')
          </li>
          <li>
            <code>align</code>: 'start' | 'center' | 'end' - Alignment of the
            paginator within its container (default: 'start')
          </li>
          <li>
            <code>disabled</code>: boolean - Whether the paginator is disabled
            (default: false)
          </li>
        </ul>

        <h3>Outputs</h3>
        <ul>
          <li>
            <code>page</code>: number - Event emitted when the page changes.
            Emits the new page number (1-based index)
          </li>
        </ul>

        <h3>Features</h3>
        <ul>
          <li>
            <strong>Page Numbers</strong>: Click directly on page numbers to
            jump to that page
          </li>
          <li>
            <strong>Smart Pagination</strong>: Shows ellipsis (...) for large
            page ranges
          </li>
          <li>
            <strong>Auto-calculated Pages</strong>: Provide total items and page
            size to automatically calculate the number of pages
          </li>
          <li>
            <strong>Rows Per Page</strong>: Dropdown to change the number of
            items per page, with automatic page recalculation
          </li>
          <li>
            <strong>Simple Mode</strong>: Clean page-only interface without
            navigation buttons
          </li>
        </ul>

        <h3>Accessibility</h3>
        <ul>
          <li>
            Uses semantic <code>&lt;nav&gt;</code> element with proper ARIA
            attributes
          </li>
          <li>
            All buttons have descriptive <code>aria-label</code> attributes
          </li>
          <li>
            Current page button has <code>aria-current="page"</code> attribute
          </li>
          <li>
            Page info has <code>aria-live="polite"</code> for screen reader
            announcements
          </li>
          <li>
            Disabled state properly communicated to assistive technologies
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginatorDocs {
  readonly Math = Math;
  readonly basicPage = signal(1);
  readonly firstLastPage = signal(1);
  readonly pageNumbersPage = signal(1);
  readonly manyPagesPage = signal(5);
  readonly simplePage = signal(1);
  readonly pageSizePage = signal(1);
  readonly currentPageSize = signal(25);
  readonly itemsPage = signal(1);
  readonly itemsPageSize = signal(50);
  readonly fullFeaturedPage = signal(1);
  readonly fullPageSize = signal(10);
  readonly smallPage = signal(1);
  readonly mediumPage = signal(1);
  readonly largePage = signal(1);
}
