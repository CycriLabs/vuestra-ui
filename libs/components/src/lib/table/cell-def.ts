import { Directive, inject, input, TemplateRef } from '@angular/core';

export interface CellContext<T> {
  readonly $implicit: T;
  readonly row: T;
}

/**
 * Registers a custom cell renderer for a column of `vx-data-table`:
 *
 * ```html
 * <ng-template vxCellDef="priority" let-issue>
 *   <issue-priority-tag [priority]="issue.priority" />
 * </ng-template>
 * ```
 *
 * The row type cannot be inferred from the template, so it defaults to `any` —
 * the same trade-off the CDK makes for `cdkCellDef`. Annotate the generic
 * explicitly when a template is reused outside of a table.
 */
@Directive({ selector: 'ng-template[vxCellDef]' })
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export class CellDef<T = any> {
  /** Id of the column this template renders. */
  readonly columnId = input.required<string>({ alias: 'vxCellDef' });

  readonly templateRef: TemplateRef<CellContext<T>> = inject(TemplateRef);

  static ngTemplateContextGuard<T>(
    _directive: CellDef<T>,
    _context: unknown
  ): _context is CellContext<T> {
    return true;
  }
}
