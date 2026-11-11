/*
 * The directives in this file deliberately reuse the CDK's own kebab-case
 * selectors so that consumers write plain CDK markup instead of repeating an
 * `vx*` attribute on every row and cell.
 */
/* eslint-disable @angular-eslint/directive-selector */
import { CdkTableModule } from '@angular/cdk/table';
import { Directive, input } from '@angular/core';
import { CellAlign } from './column';

/**
 * Styling layer on top of `@angular/cdk/table`.
 *
 * The directives below do not add behaviour, they only attach the vx look to
 * the elements the CDK already knows. Consumers write plain CDK markup and
 * import {@link TableImports}:
 *
 * ```html
 * <table cdk-table [dataSource]="rows()">
 *   <ng-container cdkColumnDef="title">
 *     <th cdk-header-cell *cdkHeaderCellDef>Title</th>
 *     <td cdk-cell *cdkCellDef="let row">{{ row.title }}</td>
 *   </ng-container>
 *
 *   <tr cdk-header-row *cdkHeaderRowDef="columns"></tr>
 *   <tr cdk-row *cdkRowDef="let row; columns: columns"></tr>
 * </table>
 * ```
 */
@Directive({
  selector: 'table[cdk-table]',
  // `border-separate` (instead of `collapse`) keeps sticky headers working in
  // native tables.
  host: {
    class:
      'vx-table w-full caption-bottom border-separate border-spacing-0 text-sm tabular-nums',
  },
})
export class Table {}

@Directive({
  selector: 'tr[cdk-header-row]',
  host: { class: 'h-10' },
})
export class HeaderRow {}

@Directive({
  selector: 'tr[cdk-row]',
  host: {
    class:
      'hover:bg-(--table-row-hover-background) data-active:bg-(--table-row-hover-background) data-[selected=true]:bg-(--table-row-selected-background) data-[selected=true]:[&>td:first-child]:shadow-[inset_3px_0_0_var(--table-row-selected-accent)] data-active:[&>td:first-child]:shadow-[inset_3px_0_0_var(--primary)] transition-colors',
  },
})
export class Row {}

@Directive({
  selector: 'th[cdk-header-cell]',
  // The alignment is bound instead of being a static class. A static
  // `text-start` next to a `text-end` from the consumer would be decided by
  // the order of the rules in the generated CSS.
  host: {
    class:
      'sticky top-0 z-10 border-b border-(--table-border) bg-(--table-header-background) px-4 text-xs text-(--table-header-foreground) align-middle font-semibold whitespace-nowrap',
    '[class.text-start]': "align() === 'start'",
    '[class.text-center]': "align() === 'center'",
    '[class.text-end]': "align() === 'end'",
  },
})
export class HeaderCell {
  /** Text alignment of the header, matching the column's cells. */
  readonly align = input<CellAlign>('start');
}

@Directive({
  selector: 'td[cdk-cell]',
  host: { class: 'border-b border-(--table-border) px-4 py-3 align-middle' },
})
export class Cell {}

@Directive({
  selector: 'tfoot tr[cdk-footer-row]',
  host: { class: 'bg-(--table-footer-background)' },
})
export class FooterRow {}

@Directive({
  selector: 'td[cdk-footer-cell]',
  host: { class: 'text-muted-foreground px-4 py-3 align-middle font-medium' },
})
export class FooterCell {}

/**
 * Everything needed to build a table by hand: the CDK table directives plus the
 * vx styling directives.
 */
export const TableImports = [
  CdkTableModule,
  Table,
  HeaderRow,
  Row,
  HeaderCell,
  Cell,
  FooterRow,
  FooterCell,
] as const;
