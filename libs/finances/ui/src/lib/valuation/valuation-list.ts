import {
  booleanAttribute,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { TableImports } from '@vuestra/components/table';
import { Tag } from '@vuestra/components/tag';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { ValuationDto, ValuationKind } from '@vuestra/finances/api';
import { TranslocoCurrencyPipe, TranslocoDatePipe } from '@vuestra/core/l10n';

const KIND_ICONS: Record<ValuationKind, string> = {
  OPENING_ANCHOR: 'flag',
  CURRENT_ANCHOR: 'sell',
  RECONCILIATION: 'fact_check',
};

/**
 * Valuations of an account as a table, newest first, with the change to the
 * previous valuation. The opening balance can be edited but not deleted.
 */
@Component({
  selector: 'valuation-list',
  imports: [
    TranslocoCurrencyPipe,
    TranslocoDatePipe,
    TableImports,
    Tag,
    Button,
    Icon,
    TranslocoDirective,
  ],
  template: `
    <div
      *transloco="let t; prefix: 'finances.sec-valuations'"
      class="overflow-x-auto rounded-lg border"
    >
      <table cdk-table [dataSource]="entries()">
        <ng-container cdkColumnDef="date">
          <th *cdkHeaderCellDef cdk-header-cell>{{ t('date') }}</th>
          <td *cdkCellDef="let entry" cdk-cell>
            <span class="flex items-center gap-2 font-medium whitespace-nowrap">
              <vx-icon
                aria-hidden="true"
                class="text-muted-foreground"
                size="s"
              >
                {{ entry.icon }}
              </vx-icon>
              {{
                entry.valuation.date | translocoDate: { dateStyle: 'medium' }
              }}
            </span>
          </td>
        </ng-container>

        <ng-container cdkColumnDef="type">
          <th *cdkHeaderCellDef cdk-header-cell>{{ t('type') }}</th>
          <td *cdkCellDef="let entry" cdk-cell>
            <vx-tag
              [outline]="entry.valuation.kind !== 'OPENING_ANCHOR'"
              [variant]="
                entry.valuation.kind === 'OPENING_ANCHOR'
                  ? 'secondary'
                  : 'default'
              "
            >
              {{ t('kinds.' + entry.valuation.kind) }}
            </vx-tag>
          </td>
        </ng-container>

        <ng-container cdkColumnDef="note">
          <th *cdkHeaderCellDef cdk-header-cell>{{ t('note') }}</th>
          <td *cdkCellDef="let entry" cdk-cell class="text-muted-foreground">
            {{ entry.note || '—' }}
          </td>
        </ng-container>

        <ng-container cdkColumnDef="balance">
          <th *cdkHeaderCellDef align="end" cdk-header-cell>
            {{ t('balance') }}
          </th>
          <td
            *cdkCellDef="let entry"
            cdk-cell
            class="text-end font-medium whitespace-nowrap"
          >
            {{
              entry.valuation.amount
                | translocoCurrency: 'symbol' : {} : entry.valuation.currency
            }}
          </td>
        </ng-container>

        <ng-container cdkColumnDef="change">
          <th *cdkHeaderCellDef align="end" cdk-header-cell>
            {{ t('change') }}
          </th>
          <td
            *cdkCellDef="let entry"
            cdk-cell
            class="text-end whitespace-nowrap"
            [class.text-destructive]="entry.change < 0"
            [class.text-muted-foreground]="!entry.change"
            [class.text-success]="entry.change > 0"
          >
            @if (entry.change) {
              {{ entry.change > 0 ? '+' : ''
              }}{{
                entry.change
                  | translocoCurrency: 'symbol' : {} : entry.valuation.currency
              }}
            } @else {
              —
            }
          </td>
        </ng-container>

        <ng-container cdkColumnDef="actions">
          <th *cdkHeaderCellDef cdk-header-cell>
            <span class="sr-only">{{ t('actions') }}</span>
          </th>
          <td *cdkCellDef="let entry" cdk-cell class="w-0 whitespace-nowrap">
            <button
              size="icon-s"
              variant="none"
              vx-button
              [attr.aria-label]="t('edit')"
              (click)="edit.emit(entry.valuation)"
            >
              <vx-icon>edit</vx-icon>
            </button>
            <button
              size="icon-s"
              variant="none"
              vx-button
              [attr.aria-label]="t('delete')"
              [class.invisible]="entry.valuation.kind === 'OPENING_ANCHOR'"
              [disabled]="entry.valuation.kind === 'OPENING_ANCHOR'"
              (click)="delete.emit(entry.valuation)"
            >
              <vx-icon>delete</vx-icon>
            </button>
          </td>
        </ng-container>

        <tr *cdkHeaderRowDef="columns()" cdk-header-row></tr>
        <tr *cdkRowDef="let row; columns: columns()" cdk-row></tr>
        <tr *cdkNoDataRow>
          <td
            class="text-muted-foreground px-4 py-6 text-center text-xs"
            [attr.colspan]="columns().length"
          >
            {{ t('empty') }}
          </td>
        </tr>
      </table>
    </div>
  `,
})
export class ValuationList {
  readonly valuations = input.required<ValuationDto[]>();

  /** Without the actions to edit and delete. */
  readonly readonly = input(false, { transform: booleanAttribute });

  readonly edit = output<ValuationDto>();
  readonly delete = output<ValuationDto>();

  protected readonly columns = computed(() => [
    'date',
    'type',
    'note',
    'balance',
    'change',
    ...(this.readonly() ? [] : ['actions']),
  ]);

  protected readonly entries = computed(() => {
    const sorted = [...this.valuations()].sort((a, b) =>
      b.date.localeCompare(a.date)
    );
    return sorted.map((valuation, index) => {
      const previous = sorted[index + 1];
      return {
        valuation,
        icon: KIND_ICONS[valuation.kind],
        note: [valuation.name, valuation.notes].filter(Boolean).join(' · '),
        change: previous ? valuation.amount - previous.amount : 0,
      };
    });
  });
}
