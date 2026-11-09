import { Component, computed, input } from '@angular/core';
import { TableImports } from '@vuestra/components/table';
import { Tag } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { WorkflowDto } from '@vuestra/projects/api';
import {
  WorkflowStateCategoryTag,
  WorkflowStateLabel,
} from '@vuestra/projects/ui';
import { WorkflowStateRow, workflowStateRows } from './workflow-overview';

const COLUMNS = ['state', 'category', 'targets'];

/**
 * The states of a workflow in board order with their category and the states
 * an issue can move to.
 */
@Component({
  selector: 'workflow-states-table',
  imports: [
    TranslocoDirective,
    TableImports,
    Tag,
    WorkflowStateCategoryTag,
    WorkflowStateLabel,
  ],
  template: `
    <div
      *transloco="let t; prefix: 'projects.secViewWorkflow'"
      class="overflow-auto"
    >
      <table cdk-table [dataSource]="rows()" [trackBy]="trackById">
        <ng-container cdkColumnDef="state">
          <th *cdkHeaderCellDef cdk-header-cell>{{ t('state') }}</th>
          <td *cdkCellDef="let row" cdk-cell>
            <span class="flex items-center gap-2 whitespace-nowrap">
              <workflow-state-label [state]="row.state" />
              @if (row.initial) {
                <vx-tag outline>{{ t('initialState') }}</vx-tag>
              }
            </span>
          </td>
        </ng-container>

        <ng-container cdkColumnDef="category">
          <th *cdkHeaderCellDef cdk-header-cell>{{ t('category') }}</th>
          <td *cdkCellDef="let row" cdk-cell>
            <workflow-state-category-tag [category]="row.state.category" />
          </td>
        </ng-container>

        <ng-container cdkColumnDef="targets">
          <th *cdkHeaderCellDef cdk-header-cell>{{ t('canMoveTo') }}</th>
          <td *cdkCellDef="let row" cdk-cell>
            @if (row.targets.length) {
              {{ row.targets.join(', ') }}
            } @else {
              <span class="text-muted-foreground">—</span>
            }
          </td>
        </ng-container>

        <tr *cdkHeaderRowDef="columns" cdk-header-row></tr>
        <tr *cdkRowDef="let row; columns: columns" cdk-row></tr>
      </table>
    </div>
  `,
})
export class WorkflowStatesTable {
  readonly workflow =
    input.required<Pick<WorkflowDto, 'states' | 'transitions'>>();

  protected readonly columns = COLUMNS;
  protected readonly rows = computed(() => workflowStateRows(this.workflow()));

  protected readonly trackById = (_index: number, row: WorkflowStateRow) =>
    row.state.id;
}
