import { Component, computed, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import {
  CellDef,
  DataTable,
  numberColumn,
  RowDetailDef,
  sortRows,
  TableColumn,
  TableState,
  templateColumn,
  textColumn,
  TableImports,
} from '@vuestra/components/table';
import { Tag, TagVariant } from '@vuestra/components/tag';
import { delay, of } from 'rxjs';
import { DemoComponents } from '../../../../components/demo-components';

type Status = 'Planned' | 'Active' | 'Done';

interface Project {
  id: number;
  name: string;
  lead: string;
  status: Status;
  budget: number;
  description: string;
}

const NAMES = [
  'Website relaunch',
  'Mobile app',
  'Data warehouse',
  'Onboarding flow',
  'Billing migration',
  'Design system',
  'Customer portal',
  'Search',
  'Reporting',
  'Single sign-on',
  'Offline mode',
  'Help center',
];
const LEADS = ['Alice', 'Bob', 'Carla', 'Dan'];
const STATUSES: Status[] = ['Planned', 'Active', 'Done'];

const PROJECTS: Project[] = Array.from({ length: 36 }, (_, index) => ({
  id: index + 1,
  name: `${NAMES[index % NAMES.length]} ${Math.floor(index / NAMES.length) + 1}`,
  lead: LEADS[index % LEADS.length],
  status: STATUSES[(index * 7 + Math.floor(index / 5)) % STATUSES.length],
  budget: 5000 + ((index * 3793) % 90000),
  description: `Scope, milestones and risks of project ${index + 1}.`,
}));

interface ProjectPage {
  rows: Project[];
  total: number;
}

function countByStatus(projects: Project[]): Record<Status, number> {
  return Object.fromEntries(
    STATUSES.map(status => [
      status,
      projects.filter(project => project.status === status).length,
    ])
  ) as Record<Status, number>;
}

const STATUS_VARIANTS: Record<Status, TagVariant> = {
  Planned: 'default',
  Active: 'info',
  Done: 'success',
};

@Component({
  imports: [
    CellDef,
    DataTable,
    DemoComponents,
    RowDetailDef,
    Tag,
    TableImports,
  ],
  template: `
    <demo-container>
      <demo-title>Table Component</demo-title>
      <demo-description>
        <code>vx-data-table</code> renders rows from column definitions, with
        sorting, paging, selection and expandable rows. For full control of the
        markup, write the CDK table yourself and import
        <code>TableImports</code>
        (see Custom Markup).
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage" [width]="960">
        <vx-data-table
          [columns]="columns"
          [data]="projects"
          [pageSize]="5"
          [pageSizeOptions]="[5, 10, 25]"
        />
      </demo-section>

      <demo-section id="custom-cells" title="Custom Cells" [width]="960">
        <p class="mb-3 text-sm">
          A <code>templateColumn</code> is rendered by the
          <code>&lt;ng-template vxCellDef&gt;</code> with the same id.
        </p>
        <vx-data-table
          [columns]="columnsWithStatus"
          [data]="projects"
          [pageSize]="5"
          [pageSizeOptions]="[5, 10, 25]"
        >
          <ng-template let-project vxCellDef="status">
            <vx-tag [variant]="statusVariant(project.status)">
              {{ project.status }}
            </vx-tag>
          </ng-template>
        </vx-data-table>
      </demo-section>

      <demo-section id="selection" title="Selection" [width]="960">
        <vx-data-table
          selectable
          [columns]="columns"
          [data]="projects"
          [pageSize]="5"
          [pageSizeOptions]="[5, 10, 25]"
          [rowId]="projectId"
          [(selected)]="selected"
        />
        <p aria-live="polite" class="mt-3 text-sm">
          {{ selected().length }} selected{{ selectedNames() }}
        </p>
      </demo-section>

      <demo-section id="expandable" title="Expandable Rows" [width]="960">
        <vx-data-table
          [columns]="columns"
          [data]="projects"
          [pageSize]="5"
          [pageSizeOptions]="[5, 10, 25]"
          [rowId]="projectId"
        >
          <ng-template let-project vxRowDetailDef>
            <p class="py-1 text-sm">{{ project.description }}</p>
          </ng-template>
        </vx-data-table>
      </demo-section>

      <demo-section id="server-side" title="Server-side Data" [width]="960">
        <p class="mb-3 text-sm">
          With <code>totalItems</code>, the table shows <code>data</code> as
          given and reports sorting and paging through <code>stateChange</code>,
          e.g. to load the page from the server.
        </p>
        <vx-data-table
          [columns]="columns"
          [data]="shownPage().rows"
          [loading]="page.isLoading()"
          [pageSize]="tableState().pageSize"
          [pageSizeOptions]="[5, 10, 25]"
          [totalItems]="shownPage().total"
          (stateChange)="tableState.set($event)"
        />
        <docs-code-block
          class="mt-3 block"
          language="html"
          [code]="serverSideExample"
        />
      </demo-section>

      <demo-section id="empty" title="Empty and Loading" [width]="960">
        <div class="flex flex-col gap-4">
          <vx-data-table [columns]="columns" [data]="[]" />
          <vx-data-table loading [columns]="columns" [data]="[]" />
        </div>
      </demo-section>

      <demo-section id="custom-markup" title="Custom Markup" [width]="960">
        <p class="mb-3 text-sm">
          <code>vx-data-table</code> builds the markup from the columns. When
          the column model doesn't fit, e.g. for grouped headers, a total row or
          cells spanning columns, write the table with
          <code>@angular/cdk/table</code> yourself and import
          <code>TableImports</code>. It contains the CDK table module and
          directives that give the CDK elements the same look (and tokens) as
          <code>vx-data-table</code>, without any extra attributes. Sorting,
          paging and selection are then up to you.
        </p>
        <div class="overflow-auto">
          <table cdk-table [dataSource]="leads">
            <!-- the group header row: only header cells -->
            <ng-container cdkColumnDef="lead-group">
              <th *cdkHeaderCellDef cdk-header-cell></th>
            </ng-container>
            <ng-container cdkColumnDef="projects-group">
              <th
                *cdkHeaderCellDef
                align="center"
                cdk-header-cell
                colspan="3"
                scope="colgroup"
              >
                Projects
              </th>
            </ng-container>
            <ng-container cdkColumnDef="budget-group">
              <th *cdkHeaderCellDef cdk-header-cell></th>
            </ng-container>

            <ng-container cdkColumnDef="lead">
              <th *cdkHeaderCellDef cdk-header-cell scope="col">Lead</th>
              <td *cdkCellDef="let row" cdk-cell>{{ row.lead }}</td>
              <td *cdkFooterCellDef cdk-footer-cell>Total</td>
            </ng-container>
            @for (status of statuses; track status) {
              <ng-container [cdkColumnDef]="status">
                <th *cdkHeaderCellDef align="end" cdk-header-cell scope="col">
                  {{ status }}
                </th>
                <td *cdkCellDef="let row" cdk-cell class="text-end">
                  {{ row.byStatus[status] }}
                </td>
                <td *cdkFooterCellDef cdk-footer-cell class="text-end">
                  {{ totalByStatus[status] }}
                </td>
              </ng-container>
            }
            <ng-container cdkColumnDef="budget">
              <th *cdkHeaderCellDef align="end" cdk-header-cell scope="col">
                Budget
              </th>
              <td *cdkCellDef="let row" cdk-cell class="text-end">
                {{ row.budget }}
              </td>
              <td *cdkFooterCellDef cdk-footer-cell class="text-end">
                {{ totalBudget }}
              </td>
            </ng-container>

            <tr *cdkHeaderRowDef="groupColumns" cdk-header-row></tr>
            <tr *cdkHeaderRowDef="leadColumns" cdk-header-row></tr>
            <tr *cdkRowDef="let row; columns: leadColumns" cdk-row></tr>
            <tfoot>
              <tr *cdkFooterRowDef="leadColumns" cdk-footer-row></tr>
            </tfoot>
          </table>
        </div>
        <docs-code-block
          class="mt-3 block"
          language="html"
          [code]="customMarkupExample"
        />
      </demo-section>

      <api-docs>
        <p><code>vx-data-table</code>:</p>
        <ul>
          <li>
            <code>columns</code>: TableColumn[] - The columns, best built with
            <code>textColumn</code>, <code>numberColumn</code> (right-aligned,
            two decimals), <code>dateColumn</code>, <code>linkColumn</code> or
            <code>templateColumn</code>
          </li>
          <li>
            <code>store</code>: TableStore - Columns chosen by the user, page
            and sort, with a Columns menu in the footer; see Table Store
          </li>
          <li><code>data</code>: T[] - The rows</li>
          <li>
            <code>totalItems</code>: number - Switches to server-side mode:
            <code>data</code> is the current page, and sorting and paging are
            only reported
          </li>
          <li>
            <code>paginate</code>: boolean - Shows the paginator (default:
            <code>true</code>); <code>pageIndex</code> (1-based),
            <code>pageSize</code> and <code>pageSizeOptions</code> set it up
          </li>
          <li><code>sort</code>: TableSort | null - The initial sort</li>
          <li>
            <code>selectable</code>: boolean - Adds a checkbox column;
            <code>showSelectAll</code> toggles the checkbox in the header
          </li>
          <li><code>selected</code>: model&lt;T[]&gt; - The selected rows</li>
          <li>
            <code>rowId</code>: (row) =&gt; unknown - Identity of a row, so it
            stays selected or expanded when the data is refetched
          </li>
          <li>
            <code>loading</code>: boolean - Dims the table and shows
            <code>loadingLabel</code> when there are no rows
          </li>
          <li>
            <code>emptyLabel</code>, <code>loadingLabel</code>: string -
            Translation keys (default: <code>table.empty</code>,
            <code>table.loading</code>)
          </li>
          <li>
            <code>stateChange</code>: output&lt;TableState&gt; - Page, page size
            and sort after every change
          </li>
          <li><code>rowClick</code>: output&lt;T&gt; - A row was clicked</li>
        </ul>
        <p class="mt-2"><code>TableColumn</code>:</p>
        <ul>
          <li>
            <code>id</code>, <code>header</code> - The id doubles as the
            property name; the header is a translation key
          </li>
          <li>
            <code>value</code>, <code>format</code> - Read and format the cell
            value
          </li>
          <li>
            <code>link</code> - Renders the cell as a router link;
            <code>template</code> - Renders it with a
            <code>vxCellDef</code> template
          </li>
          <li><code>sortable</code>, <code>align</code>, <code>width</code></li>
          <li>
            <code>sticky</code>, <code>stickyEnd</code> - Pin the column in a
            horizontally scrolling table; give its cells an opaque background
          </li>
        </ul>
        <p class="mt-2">
          <code>TableImports</code>: <code>CdkTableModule</code> plus the
          styling directives for <code>table[cdk-table]</code>,
          <code>tr[cdk-header-row]</code>, <code>tr[cdk-row]</code>,
          <code>th[cdk-header-cell]</code> (with an <code>align</code> input),
          <code>td[cdk-cell]</code>, <code>tfoot tr[cdk-footer-row]</code> and
          <code>td[cdk-footer-cell]</code>. Header cells are sticky, so wrap the
          table in an <code>overflow-auto</code> container.
        </p>
        <p class="mt-2">Templates:</p>
        <ul>
          <li>
            <code>&lt;ng-template vxCellDef="id" let-row&gt;</code> - Renders
            the cells of a column
          </li>
          <li>
            <code>&lt;ng-template vxRowDetailDef let-row&gt;</code> - Makes the
            rows expandable and renders the details
          </li>
        </ul>
        <p class="mt-2">
          Component tokens (<code>table</code>): <code>--table-border</code>,
          <code>--table-header-background</code>,
          <code>--table-header-foreground</code>,
          <code>--table-row-hover-background</code>,
          <code>--table-row-selected-background</code>,
          <code>--table-detail-background</code> and
          <code>--table-footer-background</code>.
        </p>
        <p class="mt-2">Accessibility:</p>
        <ul>
          <li>
            The header of a sortable column is a button and announces its sort
            with <code>aria-sort</code>.
          </li>
          <li>
            The expand toggle sets <code>aria-expanded</code> and
            <code>aria-controls</code> to the details.
          </li>
          <li>
            <code>rowClick</code> isn't reachable with the keyboard; also offer
            a link or button in the row, e.g. a <code>linkColumn</code>.
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class TableDocs {
  protected readonly projects = PROJECTS;

  protected readonly columns: TableColumn<Project>[] = [
    textColumn<Project, 'name'>('name', 'Name'),
    textColumn<Project, 'lead'>('lead', 'Lead'),
    textColumn<Project, 'status'>('status', 'Status'),
    numberColumn<Project, 'budget'>('budget', 'Budget'),
  ];
  protected readonly columnsWithStatus: TableColumn<Project>[] = [
    textColumn<Project, 'name'>('name', 'Name'),
    textColumn<Project, 'lead'>('lead', 'Lead'),
    templateColumn<Project>('status', 'Status', { sortable: true }),
    numberColumn<Project, 'budget'>('budget', 'Budget'),
  ];

  protected readonly projectId = (project: Project) => project.id;
  protected readonly selected = signal<readonly Project[]>([]);
  protected readonly selectedNames = computed(() => {
    const names = this.selected().map(project => project.name);
    return names.length ? `: ${names.join(', ')}` : '';
  });

  protected readonly tableState = signal<TableState>({
    pageIndex: 1,
    pageSize: 5,
    sort: null,
  });
  /** Pretends to load the page from a server. */
  protected readonly page = rxResource({
    params: () => this.tableState(),
    stream: ({ params }) => {
      const column = this.columns.find(c => c.id === params.sort?.columnId);
      const sorted =
        column && params.sort
          ? sortRows(PROJECTS, column, params.sort.direction)
          : PROJECTS;
      const start = (params.pageIndex - 1) * params.pageSize;
      return of<ProjectPage>({
        rows: sorted.slice(start, start + params.pageSize),
        total: PROJECTS.length,
      }).pipe(delay(600));
    },
  });
  /** The last loaded page, kept while the next one loads. */
  protected readonly shownPage = linkedSignal<
    ProjectPage | undefined,
    ProjectPage
  >({
    source: () => (this.page.hasValue() ? this.page.value() : undefined),
    computation: (page, previous) =>
      page ?? previous?.value ?? { rows: [], total: 0 },
  });
  protected readonly serverSideExample = `<vx-data-table
  [columns]="columns"
  [data]="page().rows"
  [loading]="loading()"
  [totalItems]="page().total"
  (stateChange)="tableState.set($event)"
/>`;

  protected readonly statuses = STATUSES;
  protected readonly groupColumns = [
    'lead-group',
    'projects-group',
    'budget-group',
  ];
  protected readonly leadColumns = ['lead', ...STATUSES, 'budget'];
  protected readonly leads = LEADS.map(lead => {
    const own = PROJECTS.filter(project => project.lead === lead);
    return {
      lead,
      byStatus: countByStatus(own),
      budget: own.reduce((sum, project) => sum + project.budget, 0),
    };
  });
  protected readonly totalByStatus = countByStatus(PROJECTS);
  protected readonly customMarkupExample = `<!-- imports: [TableImports] -->
<table cdk-table [dataSource]="leads">
  <ng-container cdkColumnDef="projects-group">
    <th cdk-header-cell *cdkHeaderCellDef colspan="3">Projects</th>
  </ng-container>
  <ng-container cdkColumnDef="lead">
    <th cdk-header-cell *cdkHeaderCellDef>Lead</th>
    <td cdk-cell *cdkCellDef="let row">{{ row.lead }}</td>
    <td cdk-footer-cell *cdkFooterCellDef>Total</td>
  </ng-container>
  <!-- … -->

  <tr cdk-header-row *cdkHeaderRowDef="groupColumns"></tr>
  <tr cdk-header-row *cdkHeaderRowDef="leadColumns"></tr>
  <tr cdk-row *cdkRowDef="let row; columns: leadColumns"></tr>
  <tfoot>
    <tr cdk-footer-row *cdkFooterRowDef="leadColumns"></tr>
  </tfoot>
</table>`;
  protected readonly totalBudget = PROJECTS.reduce(
    (sum, project) => sum + project.budget,
    0
  );

  protected statusVariant(status: Status): TagVariant {
    return STATUS_VARIANTS[status];
  }
}
