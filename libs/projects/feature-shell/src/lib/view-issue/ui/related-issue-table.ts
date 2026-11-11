import {
  booleanAttribute,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import {
  CellDef,
  DataTable,
  TableColumn,
  templateColumn,
} from '@vuestra/components/table';
import { TranslocoDirective, TranslocoPipe } from '@vuestra/core/i18n';
import { PersonAvatarLazy } from '@vuestra/persons/shared';
import { IssueDto } from '@vuestra/projects/api';
import {
  IssueKey,
  UnassignedAvatar,
  WorkflowStateLabel,
} from '@vuestra/projects/ui';

/** An issue related to the shown one, e.g. a child or a blocked issue. */
export interface RelatedIssueRow {
  /** Identifies the row, e.g. the ID of the relationship. */
  id: string;
  issue: IssueDto;
  /** Translation key of the relation, e.g. "Blocks"; has its own column. */
  relation?: string;
}

const I18N = 'projects.secViewIssue';

/**
 * Issues related to the shown one: relation, key, title, state and assignee.
 * With `removable`, a ⋯ menu per row emits `remove`.
 */
@Component({
  selector: 'related-issue-table',
  imports: [
    RouterLink,
    TranslocoDirective,
    TranslocoPipe,
    Button,
    CellDef,
    DataTable,
    Icon,
    MenuImports,
    PersonAvatarLazy,
    IssueKey,
    UnassignedAvatar,
    WorkflowStateLabel,
  ],
  template: `
    <vx-data-table
      *transloco="let t; prefix: 'projects.secViewIssue'"
      [columns]="columns()"
      [data]="rows()"
      [paginate]="false"
      [rowId]="rowId"
    >
      <ng-template let-row vxCellDef="relation">
        <span class="whitespace-nowrap">{{ row.relation | transloco }}</span>
      </ng-template>
      <ng-template let-row vxCellDef="key">
        <issue-key class="font-mono" [issue]="row.issue" />
      </ng-template>
      <ng-template let-row vxCellDef="title">
        <a
          class="text-foreground font-medium hover:underline"
          [routerLink]="issueLink(row.issue)"
        >
          {{ row.issue.title }}
        </a>
      </ng-template>
      <ng-template let-row vxCellDef="state">
        <workflow-state-label [state]="row.issue.workflowState" />
      </ng-template>
      <ng-template let-row vxCellDef="assignee">
        @if (row.issue.assignee) {
          <person-avatar-lazy [personId]="row.issue.assignee" />
        } @else {
          <unassigned-avatar />
        }
      </ng-template>
      <ng-template let-row vxCellDef="actions">
        <button
          size="icon-s"
          variant="none"
          vx-button
          [attr.aria-label]="t('moreRowActions', { key: row.issue.businessId })"
          [vxMenuTrigger]="menu"
        >
          <vx-icon size="s">more_horiz</vx-icon>
        </button>
        <vx-menu #menu="ngMenu">
          <ng-template ngMenuContent>
            <button
              value="remove"
              variant="destructive"
              vxMenuItem
              (click)="remove.emit(row)"
            >
              <vx-icon size="s">link_off</vx-icon>
              <span>{{ t('removeRelationship') }}</span>
            </button>
          </ng-template>
        </vx-menu>
      </ng-template>
    </vx-data-table>
  `,
  host: { class: 'flex flex-col' },
})
export class RelatedIssueTable {
  readonly rows = input.required<readonly RelatedIssueRow[]>();
  /** Shows a ⋯ menu per row to remove the relation. */
  readonly removable = input(false, { transform: booleanAttribute });

  readonly remove = output<RelatedIssueRow>();

  protected readonly rowId = (row: RelatedIssueRow) => row.id;

  protected readonly columns = computed(() => {
    const columns: TableColumn<RelatedIssueRow>[] = [];
    if (this.rows().some(row => row.relation)) {
      columns.push(
        templateColumn('relation', `${I18N}.relation`, { width: '9rem' })
      );
    }
    columns.push(
      templateColumn('key', `${I18N}.key`, { width: '8rem' }),
      templateColumn('title', `${I18N}.title`),
      templateColumn('state', `${I18N}.state`),
      templateColumn('assignee', `${I18N}.assignee`, { width: '6rem' })
    );
    if (this.removable()) {
      columns.push(
        templateColumn('actions', '', { align: 'end', width: '3rem' })
      );
    }
    return columns;
  });

  protected issueLink(issue: IssueDto): unknown[] {
    return ['/projects', issue.project?.slug, 'issues', issue.businessId];
  }
}
