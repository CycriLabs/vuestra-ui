import { JsonPipe } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import {
  dateFilter,
  dateRangeFilter,
  FilterBar,
  filterState,
  multiSelectFilter,
  searchFilter,
  selectFilter,
  valueFilter,
} from '@vuestra/components/filter-bar';
import { FilterOption } from '@vuestra/components/filter-chip';
import { Tag } from '@vuestra/components/tag';
import { DemoComponents } from '../../../../components/demo-components';

const STATUSES: FilterOption<string>[] = [
  { value: 'OPEN', label: 'Open' },
  { value: 'IN_PROGRESS', label: 'In progress' },
  { value: 'DONE', label: 'Done' },
];

const TYPES: FilterOption<string>[] = [
  { value: 'BUG', label: 'Bug', group: 'Work' },
  { value: 'STORY', label: 'Story', group: 'Work' },
  { value: 'EPIC', label: 'Epic' },
];

const ASSIGNEES: FilterOption<string>[] = [
  'Ada Lovelace',
  'Alan Turing',
  'Barbara Liskov',
  'Donald Knuth',
  'Edsger Dijkstra',
  'Grace Hopper',
  'John McCarthy',
  'Ken Thompson',
  'Margaret Hamilton',
  'Niklaus Wirth',
].map(name => ({ value: name.toLowerCase().replace(' ', '-'), label: name }));

const DEFINITION_EXAMPLE = `readonly filters = filterState(
  {
    search: searchFilter({ label: 'issues.search' }),
    status: selectFilter({
      label: 'issues.status',
      options: () => this.statusOptions(),
      values: ISSUE_STATUSES,
    }),
    type: multiSelectFilter({ label: 'issues.type', options: () => types }),
    // a search field above long lists
    assignee: multiSelectFilter({
      label: 'issues.assignee',
      options: () => this.assigneeOptions(),
      searchable: true,
    }),
    created: dateRangeFilter({ label: 'issues.created' }),
    // set by links from other pages, shown by the page itself
    milestone: valueFilter(),
  },
  // changing a filter shows the first page
  { onChange: () => this.page.set(null) }
);

// typed from the definitions, e.g. status: IssueStatus | null
readonly request = computed(() => {
  const { search, status, type, created } = this.filters.value();
  return {
    search: search || undefined,
    status: status ?? undefined,
    type: type.length > 0 ? [...type] : undefined,
    createdFrom: created?.start?.toISOString(),
  };
});`;

const TEMPLATE_EXAMPLE = `<vx-filter-bar [label]="t('filterIssues')" [state]="filters">
  @if (filters.value().milestone; as milestone) {
    <vx-tag removable (removed)="filters.set({ milestone: null })">
      {{ milestone }}
    </vx-tag>
  }
</vx-filter-bar>`;

@Component({
  imports: [Button, DemoComponents, FilterBar, JsonPipe, Tag],
  template: `
    <demo-container>
      <demo-title>Filter Bar</demo-title>
      <demo-description>
        <code>vx-filter-bar</code> shows the filters of a page as a row of
        chips: a search field, menus to pick one or more options and calendars
        to pick a day or a range of days. The filters are defined as data and
        kept by <code>filterState()</code>, by default in the query parameters,
        so a filtered page survives reloads and can be linked. The page maps the
        typed values to its request.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage" [width]="960">
        <vx-filter-bar label="Filter issues" [state]="filters">
          @if (filters.value().milestone; as milestone) {
            <vx-tag
              removable
              removeLabel="Remove milestone filter"
              (removed)="filters.set({ milestone: null })"
            >
              Milestone {{ milestone }}
            </vx-tag>
          }
        </vx-filter-bar>
        <div class="mt-4 flex flex-wrap items-center gap-2">
          <button
            size="sm"
            variant="outline"
            vxButton
            (click)="filters.set({ milestone: '2026.4' })"
          >
            Link to a milestone
          </button>
          <button
            size="sm"
            variant="outline"
            vxButton
            (click)="manyOrganizations.set(!manyOrganizations())"
          >
            {{ manyOrganizations() ? 'One organization' : 'Two organizations' }}
          </button>
          <span class="text-muted-foreground text-sm">
            {{ filters.activeCount() }} active, {{ changes() }} changes
          </span>
        </div>
        <pre class="bg-muted mt-4 overflow-x-auto rounded-md p-3 text-xs">{{
          filters.value() | json
        }}</pre>
      </demo-section>

      <demo-section id="definitions" title="Definitions" [width]="960">
        <p class="mb-3 text-sm">
          Define the filters in a store or component and map their values to the
          request. Labels and placeholders are translation keys; option labels
          are shown as given.
        </p>
        <docs-code-block language="ts" [code]="definitionExample" />
        <p class="my-3 text-sm">
          Bind the state to the bar; content is placed after the chips, e.g. a
          tag for a filter without a control.
        </p>
        <docs-code-block language="html" [code]="templateExample" />
      </demo-section>

      <api-docs>
        <h3 class="font-semibold">Filters</h3>
        <ul>
          <li>
            <code>searchFilter</code>: string - A search field; applies typed
            text after <code>debounce</code> ms (300), trimmed
          </li>
          <li>
            <code>selectFilter&lt;T&gt;</code>: T | null - A chip to pick one of
            the <code>options</code>
          </li>
          <li>
            <code>multiSelectFilter&lt;T&gt;</code>: readonly T[] - A chip to
            pick any number of the <code>options</code>, kept comma separated
          </li>
          <li>
            <code>dateFilter</code>: Date | null - A chip with a calendar, kept
            as local day, e.g. <code>2026-11-12</code>
          </li>
          <li>
            <code>dateRangeFilter</code>: DateRange | null - A chip with a range
            calendar, kept as e.g. <code>2026-11-01..2026-11-12</code>; either
            end may be open in links
          </li>
          <li>
            <code>valueFilter&lt;T&gt;</code>: T | null - No control and no
            label, e.g. set by a link; cleared with the other filters
          </li>
        </ul>
        <p>The filters take:</p>
        <ul>
          <li><code>label</code>: string - Translation key of the name</li>
          <li>
            <code>param</code>: string - Query parameter; the key by default
          </li>
          <li>
            <code>hidden</code>: () =&gt; boolean - Hides the control, e.g.
            while there is only one option
          </li>
          <li>
            <code>options</code>: () =&gt; FilterOption[] - The options of
            select filters, read reactively, e.g. from a query
          </li>
          <li>
            <code>values</code>: readonly T[] - Known values of select and value
            filters; others in the URL are ignored
          </li>
          <li>
            <code>searchable</code>: boolean - A search field above the options
            of select filters, for long lists like persons
          </li>
          <li>
            <code>remote</code>: RemoteSearch - Searches the options of select
            filters somewhere else, e.g. in the backend; <code>search</code> is
            called with the typed text, <code>selected</code> names the selected
            options and <code>status</code> tells whether they are loading or
            failed to load
          </li>
          <li>
            <code>defaultValue</code>: () =&gt; DateRange - The range of a date
            range filter without query parameter, e.g. the current quarter; not
            kept in the URL, not counted as set and shown again when cleared
          </li>
        </ul>
        <h3 class="font-semibold">filterState(definitions, options)</h3>
        <ul>
          <li>
            <code>url</code>: boolean - Keep the values in the query parameters
            (default) or in memory
          </li>
          <li>
            <code>onChange</code>: (changed: string[]) =&gt; void - Called after
            a change with the keys of the changed filters, e.g. to show the
            first page or clear a dependent filter
          </li>
          <li>
            Returns <code>value</code>, <code>activeCount</code>,
            <code>active</code>, <code>set(change)</code> and
            <code>reset()</code>
          </li>
        </ul>
        <h3 class="font-semibold">vx-filter-bar</h3>
        <ul>
          <li><code>state</code>: FilterState - The filters to show</li>
          <li>
            <code>label</code>: string - Accessible name of the search region
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class FilterBarDocs {
  protected readonly definitionExample = DEFINITION_EXAMPLE;
  protected readonly templateExample = TEMPLATE_EXAMPLE;
  protected readonly manyOrganizations = signal(false);
  protected readonly changes = signal(0);

  private readonly organizations = computed<FilterOption<string>[]>(() => [
    { value: 'acme', label: 'Acme' },
    ...(this.manyOrganizations() ? [{ value: 'globex', label: 'Globex' }] : []),
  ]);

  protected readonly filters = filterState(
    {
      search: searchFilter({
        label: 'filterBarDocs.search',
        placeholder: 'filterBarDocs.searchPlaceholder',
      }),
      status: selectFilter({
        label: 'filterBarDocs.status',
        options: () => STATUSES,
        values: STATUSES.map(status => status.value),
      }),
      type: multiSelectFilter({
        label: 'filterBarDocs.type',
        options: () => TYPES,
      }),
      assignee: multiSelectFilter({
        label: 'filterBarDocs.assignee',
        options: () => ASSIGNEES,
        searchable: true,
      }),
      organization: selectFilter({
        label: 'filterBarDocs.organization',
        options: this.organizations,
        hidden: () => this.organizations().length < 2,
      }),
      due: dateFilter({ label: 'filterBarDocs.due' }),
      created: dateRangeFilter({ label: 'filterBarDocs.created' }),
      milestone: valueFilter(),
    },
    { url: false, onChange: () => this.changes.update(count => count + 1) }
  );
}
