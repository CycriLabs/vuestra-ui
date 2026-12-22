import {
  booleanAttribute,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import {
  CellDef,
  DataTable,
  TableColumn,
  templateColumn,
} from '@vuestra/components/table';
import { Tag } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { MilestoneDto } from '@vuestra/projects/api';
import { DueDate } from '@vuestra/projects/ui';

const I18N = 'projects.secViewMilestones';

const COLUMNS: TableColumn<MilestoneDto>[] = [
  templateColumn('milestone', `${I18N}.milestone`),
  templateColumn('status', `${I18N}.status`),
  templateColumn('issues', `${I18N}.issues`, { align: 'end' }),
  templateColumn('start', `${I18N}.start`),
  templateColumn('due', `${I18N}.due`),
  templateColumn('actions', '', { align: 'end', width: '3rem' }),
];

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
    CellDef,
    DataTable,
    Tag,
    DueDate,
  ],
  template: `
    <vx-data-table
      *transloco="let t; prefix: 'projects.secViewMilestones'"
      [columns]="columns()"
      [data]="milestones()"
      [paginate]="false"
      [rowId]="rowId"
    >
      <ng-template let-milestone vxCellDef="milestone">
        <div class="flex min-w-60 items-start gap-2">
          <vx-icon class="text-muted-foreground mt-0.5" size="s">flag</vx-icon>
          <div class="flex min-w-0 flex-col">
            <span class="font-semibold">{{ milestone.version }}</span>
            <span class="text-muted-foreground line-clamp-1 text-xs">
              {{ milestone.description || t('noDescription') }}
            </span>
          </div>
        </div>
      </ng-template>

      <ng-template let-milestone vxCellDef="status">
        @if (milestone.closed) {
          <vx-tag prependIcon="check" variant="success">
            {{ t('finished') }}
          </vx-tag>
        } @else {
          <vx-tag outline>{{ t('open') }}</vx-tag>
        }
      </ng-template>

      <ng-template let-milestone vxCellDef="issues">
        <span class="tabular-nums">
          {{ issueCounts().get(milestone.id) ?? 0 }}
        </span>
      </ng-template>

      <ng-template let-milestone vxCellDef="start">
        <due-date done [date]="milestone.startDate" />
      </ng-template>

      <ng-template let-milestone vxCellDef="due">
        <due-date [date]="milestone.dueDate" [done]="milestone.closed" />
      </ng-template>

      <ng-template let-milestone vxCellDef="actions">
        <button
          size="icon-s"
          variant="none"
          vx-button
          [attr.aria-label]="t('actionsOf', { milestone: milestone.version })"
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
      </ng-template>
    </vx-data-table>
  `,
  host: { class: 'flex flex-col' },
})
export class MilestoneTable {
  readonly milestones = input.required<readonly MilestoneDto[]>();
  /** Number of issues per milestone ID. */
  readonly issueCounts = input<ReadonlyMap<string, number>>(new Map());

  /** Leaves out the actions of the milestones. */
  readonly readonly = input(false, { transform: booleanAttribute });

  readonly edit = output<MilestoneDto>();
  readonly toggleFinished = output<MilestoneDto>();
  readonly delete = output<MilestoneDto>();

  protected readonly columns = computed(() =>
    this.readonly() ? COLUMNS.filter(({ id }) => id !== 'actions') : COLUMNS
  );

  protected readonly rowId = (milestone: MilestoneDto) => milestone.id;
}
