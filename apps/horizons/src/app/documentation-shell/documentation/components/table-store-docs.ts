import { Component, computed } from '@angular/core';
import { FilterBar, selectFilter } from '@vuestra/components/filter-bar';
import {
  DataTable,
  numberColumn,
  sortRows,
  TableColumn,
  tableState,
  textColumn,
} from '@vuestra/components/table';
import { DemoComponents } from '../../../../components/demo-components';

interface Project {
  id: number;
  name: string;
  lead: string;
  status: string;
  budget: number;
  started: string;
}

const LEADS = ['Alice', 'Bob', 'Carla', 'Dan'];
const STATUSES = ['Planned', 'Active', 'Done'];

const PROJECTS: Project[] = Array.from({ length: 30 }, (_, index) => ({
  id: index + 1,
  name: `Project ${index + 1}`,
  lead: LEADS[index % LEADS.length],
  status: STATUSES[(index * 7) % STATUSES.length],
  budget: 5000 + ((index * 3793) % 90000),
  started: `2026-${String((index % 12) + 1).padStart(2, '0')}-01`,
}));

const COLUMNS: TableColumn<Project>[] = [
  textColumn<Project, 'name'>('name', 'Name', { required: true }),
  textColumn<Project, 'lead'>('lead', 'Lead'),
  textColumn<Project, 'status'>('status', 'Status'),
  numberColumn<Project, 'budget'>('budget', 'Budget'),
  textColumn<Project, 'started'>('started', 'Started', { hidden: true }),
];

const STORE_EXAMPLE = `readonly table = tableState({
  // the chosen columns are kept under this id
  id: 'projects.overview',
  columns: [
    textColumn('name', 'projects.name', { required: true }),
    textColumn('lead', 'projects.lead'),
    numberColumn('budget', 'projects.budget'),
    textColumn('started', 'projects.started', { hidden: true }),
  ],
  filters: {
    status: selectFilter({ label: 'projects.status', options: () => statuses }),
  },
  sort: { columnId: 'name', direction: 'asc' },
  // e.g. to clear a selection
  onChange: () => this.selection.set([]),
});

readonly request = computed(() => {
  const { pageIndex, pageSize, sort } = this.table.state();
  const { status } = this.table.filters.value();
  return { status, $top: pageSize, $skip: (pageIndex - 1) * pageSize, ... };
});`;

const TEMPLATE_EXAMPLE = `<vx-filter-bar [state]="table.filters" />
<vx-data-table
  [data]="rows()"
  [loading]="query.isFetching()"
  [store]="table"
  [totalItems]="total()"
/>`;

const STORAGE_EXAMPLE = `import { TABLE_SETTINGS_USER } from '@vuestra/components/table-settings';

// e.g. in the app config: keep the columns per signed-in user …
{
  provide: TABLE_SETTINGS_USER,
  useFactory: () => {
    const auth = inject(AuthService);
    return () => auth.user()?.id ?? '';
  },
},
// … or on the server instead of in the local storage
{ provide: TableSettingsStorage, useClass: ServerTableSettingsStorage },`;

@Component({
  imports: [DataTable, DemoComponents, FilterBar],
  template: `
    <demo-container>
      <demo-title>Table Store</demo-title>
      <demo-description>
        <code>tableState()</code> keeps the state of a
        <code>vx-data-table</code>: its filters, page, sort and the columns the
        user chose. Filters, page and sort are kept in the query parameters by
        default; the chosen columns are kept per table and user by
        <code>TableSettingsStorage</code>. Bound to the table, it shows the
        chosen columns and a Columns menu in the footer, to show, hide and move
        them.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage" [width]="960">
        <vx-filter-bar
          class="mb-3"
          label="Filter projects"
          [state]="table.filters"
        />
        <vx-data-table
          class="rounded-md border"
          [data]="page().rows"
          [pageSizeOptions]="[5, 10, 25]"
          [store]="table"
          [totalItems]="page().total"
        />
      </demo-section>

      <demo-section id="definition" title="Definition" [width]="960">
        <p class="mb-3 text-sm">
          Define the store in a store or component and map its filters and state
          to the request; the rows are loaded as usual.
        </p>
        <docs-code-block language="ts" [code]="storeExample" />
        <p class="my-3 text-sm">
          Bind the filters to <code>vx-filter-bar</code> and the store to the
          table; it takes columns, page and sort from the store.
        </p>
        <docs-code-block language="html" [code]="templateExample" />
      </demo-section>

      <demo-section id="storage" title="Storage" [width]="960">
        <p class="mb-3 text-sm">
          The chosen columns are kept in the local storage of the browser by
          default. Provide the user to keep them per user, or another
          <code>TableSettingsStorage</code> to keep them elsewhere.
        </p>
        <docs-code-block language="ts" [code]="storageExample" />
      </demo-section>

      <api-docs>
        <h3 class="font-semibold">tableState(config)</h3>
        <ul>
          <li>
            <code>id</code>: string - Id under which the chosen columns are
            kept; tables with the same id share them
          </li>
          <li>
            <code>columns</code>: TableColumn[] - All columns in their default
            order; the chosen ones take the place of the first optional column
          </li>
          <li>
            <code>filters</code>: FilterDefinitions - The filters, see Filter
            Bar; a change shows the first page
          </li>
          <li>
            <code>url</code>: boolean - Keep filters, page and sort in the query
            parameters (default) or in memory
          </li>
          <li>
            <code>pageSize</code>: number - 25 by default; <code>sort</code>:
            TableSort - Unsorted by default
          </li>
          <li>
            <code>onChange</code>: () =&gt; void - Called after the filters, the
            page or the sort changed
          </li>
        </ul>
        <p>
          Returns <code>filters</code>, <code>state</code> and
          <code>setState()</code>, <code>columns</code>,
          <code>columnChoices</code>, <code>customized</code>,
          <code>toggleColumn()</code>, <code>moveColumn()</code> and
          <code>resetColumns()</code>.
        </p>
        <h3 class="font-semibold">TableColumn</h3>
        <ul>
          <li>
            <code>required</code>: boolean - Always shown at its place, not in
            the Columns menu
          </li>
          <li><code>hidden</code>: boolean - Hidden until the user shows it</li>
        </ul>
        <h3 class="font-semibold">Query parameters</h3>
        <ul>
          <li>
            <code>page</code>, <code>pageSize</code> and <code>sort</code>, e.g.
            <code>?page=2&amp;sort=budget,desc</code>; defaults are left out
          </li>
        </ul>
        <h3 class="font-semibold">Accessibility</h3>
        <ul>
          <li>The Columns button opens a dialog with a checkbox per column.</li>
          <li>
            The drag handle of a column also moves it with the up and down keys
            and keeps the focus.
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class TableStoreDocs {
  protected readonly storeExample = STORE_EXAMPLE;
  protected readonly templateExample = TEMPLATE_EXAMPLE;
  protected readonly storageExample = STORAGE_EXAMPLE;

  protected readonly table = tableState({
    id: 'horizons.projects',
    columns: COLUMNS,
    filters: {
      status: selectFilter({
        label: 'Status',
        options: () => STATUSES.map(value => ({ value, label: value })),
      }),
      lead: selectFilter({
        label: 'Lead',
        options: () => LEADS.map(value => ({ value, label: value })),
      }),
    },
    url: false,
    pageSize: 5,
  });

  /** Pretends to load the page from a server. */
  protected readonly page = computed(() => {
    const { status, lead } = this.table.filters.value();
    const { pageIndex, pageSize, sort } = this.table.state();
    const matching = PROJECTS.filter(
      project =>
        (!status || project.status === status) &&
        (!lead || project.lead === lead)
    );
    const column = COLUMNS.find(candidate => candidate.id === sort?.columnId);
    const sorted =
      column && sort ? sortRows(matching, column, sort.direction) : matching;
    const start = (pageIndex - 1) * pageSize;
    return {
      rows: sorted.slice(start, start + pageSize),
      total: matching.length,
    };
  });
}
