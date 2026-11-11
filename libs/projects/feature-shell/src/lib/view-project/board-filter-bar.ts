import { Component, computed, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FilterChipMenu, FilterOption } from '@vuestra/components/filter-chip';
import { Input } from '@vuestra/components/input';
import { translate, TranslocoDirective } from '@vuestra/core/i18n';
import { IssueType, IssueTypeMapping } from '@vuestra/projects/api';

/**
 * Toolbar of a board: a card filter and the Assignee and Type chips. Content
 * is placed after the chips, e.g. links or buttons pushed to the end.
 */
@Component({
  selector: 'board-filter-bar',
  imports: [FormsModule, Input, TranslocoDirective, FilterChipMenu],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.board'">
      <input
        class="max-w-64 min-w-40 flex-1"
        type="search"
        vxInput
        [attr.aria-label]="t('filterCards')"
        [placeholder]="t('filterCards')"
        [(ngModel)]="query"
      />
      <vx-filter-chip-menu
        [label]="t('assignee')"
        [options]="assigneeOptions()"
        [(selected)]="assignees"
      />
      <vx-filter-chip-menu
        [label]="t('type')"
        [options]="typeOptions()"
        [(selected)]="types"
      />
      <ng-content />
    </ng-container>
  `,
  host: {
    class: 'flex flex-wrap items-center gap-2',
  },
})
export class BoardFilterBar {
  /** People that can be picked as assignee, e.g. those of the shown issues. */
  readonly assigneeOptions = input<FilterOption<string>[]>([]);

  readonly query = model('');
  readonly assignees = model<string[]>([]);
  readonly types = model<IssueType[]>([]);

  protected readonly typeOptions = computed<FilterOption<IssueType>[]>(() =>
    Object.entries(IssueTypeMapping).map(([value, label]) => ({
      value: value as IssueType,
      label: translate(label),
    }))
  );
}

/**
 * The assignees of the given issues as options, sorted by name; unknown names
 * fall back to the ID.
 */
export function assigneeOptions(
  issues: readonly { assignee?: string | null }[],
  names: ReadonlyMap<string, string>
): FilterOption<string>[] {
  const ids = new Set(
    issues.flatMap(issue => (issue.assignee ? [issue.assignee] : []))
  );
  return [...ids]
    .map(id => ({ value: id, label: names.get(id) ?? id }))
    .sort((a, b) => a.label.localeCompare(b.label));
}
