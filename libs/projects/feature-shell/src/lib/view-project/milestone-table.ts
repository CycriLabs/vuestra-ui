import { Component, input, output } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { TableImports } from '@vuestra/components/table';
import { Tag } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { MilestoneDto } from '@vuestra/projects/api';
import { DueDate } from '@vuestra/projects/ui';

const COLUMNS = ['milestone', 'status', 'issues', 'start', 'due', 'actions'];

/**
 * Milestones with status, number of issues and dates. Each row has a menu to
 * edit, finish or reopen and delete the milestone.
 */
@Component({
  selector: 'milestone-table',
  imports: [
    TranslocoDirective,
    Button,
    Icon,
    MenuImports,
    TableImports,
    Tag,
    DueDate,
  ],
  template: `
    <div
      *transloco="let t; prefix: 'projects.secViewMilestones'"
      class="overflow-auto"
    >
      <table cdk-table [dataSource]="milestones()" [trackBy]="trackById">
        <ng-container cdkColumnDef="milestone">
          <th *cdkHeaderCellDef cdk-header-cell>{{ t('milestone') }}</th>
          <td *cdkCellDef="let milestone" cdk-cell>
            <div class="flex min-w-60 items-start gap-2">
              <vx-icon class="text-muted-foreground mt-0.5" size="s">
                flag
              </vx-icon>
              <div class="flex min-w-0 flex-col">
                <span class="font-semibold">{{ milestone.version }}</span>
                <span class="text-muted-foreground line-clamp-1 text-xs">
                  {{ milestone.description || t('noDescription') }}
                </span>
              </div>
            </div>
          </td>
        </ng-container>

        <ng-container cdkColumnDef="status">
          <th *cdkHeaderCellDef cdk-header-cell>{{ t('status') }}</th>
          <td *cdkCellDef="let milestone" cdk-cell>
            @if (milestone.closed) {
              <vx-tag prependIcon="check" variant="success">
                {{ t('finished') }}
              </vx-tag>
            } @else {
              <vx-tag outline>{{ t('open') }}</vx-tag>
            }
          </td>
        </ng-container>

        <ng-container cdkColumnDef="issues">
          <th *cdkHeaderCellDef cdk-header-cell class="text-end">
            {{ t('issues') }}
          </th>
          <td
            *cdkCellDef="let milestone"
            cdk-cell
            class="text-end tabular-nums"
          >
            {{ issueCounts().get(milestone.id) ?? 0 }}
          </td>
        </ng-container>

        <ng-container cdkColumnDef="start">
          <th *cdkHeaderCellDef cdk-header-cell>{{ t('start') }}</th>
          <td *cdkCellDef="let milestone" cdk-cell class="whitespace-nowrap">
            <due-date done [date]="milestone.startDate" />
          </td>
        </ng-container>

        <ng-container cdkColumnDef="due">
          <th *cdkHeaderCellDef cdk-header-cell>{{ t('due') }}</th>
          <td *cdkCellDef="let milestone" cdk-cell class="whitespace-nowrap">
            <due-date [date]="milestone.dueDate" [done]="milestone.closed" />
          </td>
        </ng-container>

        <ng-container cdkColumnDef="actions">
          <th *cdkHeaderCellDef cdk-header-cell class="w-12">
            <span class="sr-only">{{ t('actions') }}</span>
          </th>
          <td *cdkCellDef="let milestone" cdk-cell>
            <button
              size="icon-s"
              variant="none"
              vx-button
              [attr.aria-label]="
                t('actionsOf', { milestone: milestone.version })
              "
              [vxMenuTrigger]="menu"
            >
              <vx-icon size="s">more_horiz</vx-icon>
            </button>
            <vx-menu #menu="ngMenu">
              <ng-template ngMenuContent>
                <button value="edit" vxMenuItem (click)="edit.emit(milestone)">
                  <vx-icon size="s">edit</vx-icon>
                  <span>{{ t('editMilestone') }}</span>
                </button>
                <button
                  value="finish"
                  vxMenuItem
                  (click)="toggleFinished.emit(milestone)"
                >
                  @if (milestone.closed) {
                    <vx-icon size="s">replay</vx-icon>
                    <span>{{ t('reopenMilestone') }}</span>
                  } @else {
                    <vx-icon size="s">check_circle</vx-icon>
                    <span>{{ t('finishMilestone') }}</span>
                  }
                </button>
                <button
                  value="delete"
                  variant="destructive"
                  vxMenuItem
                  (click)="delete.emit(milestone)"
                >
                  <vx-icon size="s">delete</vx-icon>
                  <span>{{ t('deleteMilestone') }}</span>
                </button>
              </ng-template>
            </vx-menu>
          </td>
        </ng-container>

        <tr *cdkHeaderRowDef="columns" cdk-header-row></tr>
        <tr *cdkRowDef="let row; columns: columns" cdk-row></tr>
      </table>
    </div>
  `,
})
export class MilestoneTable {
  readonly milestones = input.required<readonly MilestoneDto[]>();
  /** Number of issues per milestone ID. */
  readonly issueCounts = input<ReadonlyMap<string, number>>(new Map());

  readonly edit = output<MilestoneDto>();
  readonly toggleFinished = output<MilestoneDto>();
  readonly delete = output<MilestoneDto>();

  protected readonly columns = COLUMNS;

  protected readonly trackById = (_index: number, milestone: MilestoneDto) =>
    milestone.id;
}
