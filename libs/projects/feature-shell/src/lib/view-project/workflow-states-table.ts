import { Component, computed, input } from '@angular/core';
import {
  CellDef,
  DataTable,
  TableColumn,
  templateColumn,
} from '@vuestra/components/table';
import { Tag } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { WorkflowDto } from '@vuestra/projects/api';
import {
  WorkflowStateCategoryTag,
  WorkflowStateLabel,
} from '@vuestra/projects/ui';
import { WorkflowStateRow, workflowStateRows } from './workflow-overview';

const I18N = 'projects.secViewWorkflow';

const COLUMNS: TableColumn<WorkflowStateRow>[] = [
  templateColumn('state', `${I18N}.state`),
  templateColumn('category', `${I18N}.category`),
  templateColumn('targets', `${I18N}.canMoveTo`),
];

/**
 * The states of a workflow in board order with their category and the states
 * an issue can move to.
 */
@Component({
  selector: 'workflow-states-table',
  imports: [
    TranslocoDirective,
    CellDef,
    DataTable,
    Tag,
    WorkflowStateCategoryTag,
    WorkflowStateLabel,
  ],
  template: `
    <vx-data-table
      *transloco="let t; prefix: 'projects.secViewWorkflow'"
      [columns]="columns"
      [data]="rows()"
      [paginate]="false"
      [rowId]="rowId"
    >
      <ng-template let-row vxCellDef="state">
        <span class="flex items-center gap-2 whitespace-nowrap">
          <workflow-state-label [state]="row.state" />
          @if (row.initial) {
            <vx-tag outline>{{ t('initialState') }}</vx-tag>
          }
        </span>
      </ng-template>

      <ng-template let-row vxCellDef="category">
        <workflow-state-category-tag [category]="row.state.category" />
      </ng-template>

      <ng-template let-row vxCellDef="targets">
        @if (row.targets.length) {
          {{ row.targets.join(', ') }}
        } @else {
          <span class="text-muted-foreground">—</span>
        }
      </ng-template>
    </vx-data-table>
  `,
  host: { class: 'flex flex-col' },
})
export class WorkflowStatesTable {
  readonly workflow =
    input.required<Pick<WorkflowDto, 'states' | 'transitions'>>();

  protected readonly columns = COLUMNS;
  protected readonly rows = computed(() => workflowStateRows(this.workflow()));

  protected readonly rowId = (row: WorkflowStateRow) => row.state.id;
}
