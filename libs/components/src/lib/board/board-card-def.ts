import { Directive, inject, TemplateRef } from '@angular/core';

export interface BoardCardContext<T> {
  readonly $implicit: T;
  readonly item: T;
}

/**
 * Renders the cards of a `vx-board`:
 *
 * ```html
 * <ng-template let-issue vxBoardCard>
 *   <issue-card [issue]="issue" />
 * </ng-template>
 * ```
 *
 * The item type cannot be inferred from the template, so it defaults to `any`,
 * the same trade-off as `vxCellDef`.
 */
@Directive({ selector: 'ng-template[vxBoardCard]' })
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export class BoardCardDef<T = any> {
  readonly templateRef: TemplateRef<BoardCardContext<T>> = inject(TemplateRef);

  static ngTemplateContextGuard<T>(
    _directive: BoardCardDef<T>,
    _context: unknown
  ): _context is BoardCardContext<T> {
    return true;
  }
}
