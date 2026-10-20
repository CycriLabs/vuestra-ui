import { Directive, inject, TemplateRef } from '@angular/core';
import { CellContext } from './cell-def';

/**
 * Makes the rows of `vx-data-table` expandable; the template renders the
 * details shown below an expanded row:
 *
 * ```html
 * <ng-template vxRowDetailDef let-issue>
 *   <issue-description [issue]="issue" />
 * </ng-template>
 * ```
 *
 * Like {@link CellDef}, the row type cannot be inferred from the template.
 */
@Directive({ selector: 'ng-template[vxRowDetailDef]' })
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export class RowDetailDef<T = any> {
  readonly templateRef: TemplateRef<CellContext<T>> = inject(TemplateRef);

  static ngTemplateContextGuard<T>(
    _directive: RowDetailDef<T>,
    _context: unknown
  ): _context is CellContext<T> {
    return true;
  }
}
