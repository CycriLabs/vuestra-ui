/*
 * The directives in this file deliberately reuse the CDK's own kebab-case
 * selectors so that consumers write plain CDK markup instead of repeating an
 * `eamx*` attribute on every row and cell.
 */
/* eslint-disable @angular-eslint/directive-selector */
import { CdkTableModule } from '@angular/cdk/table';
import { Directive } from '@angular/core';

/**
 * Styling layer on top of `@angular/cdk/table`.
 *
 * The directives below do not add behaviour, they only attach the eamx look to
 * the elements the CDK already knows. Consumers write plain CDK markup and
 * import {@link EAMX_TABLE}:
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
    class: 'w-full caption-bottom border-separate border-spacing-0 text-sm',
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
      'hover:bg-muted/50 data-[selected=true]:bg-primary-subtle transition-colors',
  },
})
export class Row {}

@Directive({
  selector: 'th[cdk-header-cell]',
  host: {
    class:
      'bg-card text-on-muted sticky top-0 z-10 border-b px-3 text-start align-middle font-medium whitespace-nowrap',
  },
})
export class HeaderCell {}

@Directive({
  selector: 'td[cdk-cell]',
  host: { class: 'border-b px-3 py-2 align-middle' },
})
export class Cell {}

@Directive({
  selector: 'tfoot tr[cdk-footer-row]',
  host: { class: 'bg-card' },
})
export class FooterRow {}

@Directive({
  selector: 'td[cdk-footer-cell]',
  host: { class: 'text-on-muted px-3 py-2 align-middle font-medium' },
})
export class FooterCell {}

/**
 * Everything needed to build a table by hand: the CDK table directives plus the
 * eamx styling directives.
 */
export const EAMX_TABLE = [
  CdkTableModule,
  Table,
  HeaderRow,
  Row,
  HeaderCell,
  Cell,
  FooterRow,
  FooterCell,
] as const;
