import { Component, computed, input, output } from '@angular/core';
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
 * Valuations of an account, newest first, with the change to the previous
 * valuation. The opening balance can be edited but not deleted.
 */
@Component({
  selector: 'valuation-list',
  imports: [
    TranslocoCurrencyPipe,
    TranslocoDatePipe,
    Tag,
    Button,
    Icon,
    TranslocoDirective,
  ],
  template: `
    <ul *transloco="let t; prefix: 'finances.sec-valuations'" class="divide-y">
      @for (entry of entries(); track entry.valuation.id) {
        <li class="flex items-center gap-3 py-2.5">
          <vx-icon class="text-muted-foreground">{{ entry.icon }}</vx-icon>

          <div class="flex min-w-0 grow flex-col">
            <span class="flex items-center gap-2 text-sm">
              <span class="font-medium">
                {{
                  entry.valuation.date | translocoDate: { dateStyle: 'medium' }
                }}
              </span>
              <vx-tag>{{ t('kinds.' + entry.valuation.kind) }}</vx-tag>
            </span>
            @if (entry.valuation.name || entry.valuation.notes) {
              <span class="text-muted-foreground truncate text-xs">
                {{ entry.valuation.name }}
                @if (entry.valuation.name && entry.valuation.notes) {
                  ·
                }
                {{ entry.valuation.notes }}
              </span>
            }
          </div>

          <div class="flex shrink-0 flex-col items-end">
            <span class="text-sm font-medium tabular-nums">
              {{
                entry.valuation.amount
                  | translocoCurrency: 'symbol' : {} : entry.valuation.currency
              }}
            </span>
            @if (entry.change) {
              <span
                class="text-xs tabular-nums"
                [class.text-destructive]="entry.change < 0"
                [class.text-success]="entry.change > 0"
              >
                {{ entry.change > 0 ? '+' : ''
                }}{{
                  entry.change
                    | translocoCurrency
                      : 'symbol'
                      : {}
                      : entry.valuation.currency
                }}
              </span>
            }
          </div>

          <div class="flex shrink-0">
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
          </div>
        </li>
      } @empty {
        <li class="text-muted-foreground py-4 text-center text-xs">
          {{ t('empty') }}
        </li>
      }
    </ul>
  `,
})
export class ValuationList {
  readonly valuations = input.required<ValuationDto[]>();

  readonly edit = output<ValuationDto>();
  readonly delete = output<ValuationDto>();

  protected readonly entries = computed(() => {
    const sorted = [...this.valuations()].sort((a, b) =>
      b.date.localeCompare(a.date)
    );
    return sorted.map((valuation, index) => {
      const previous = sorted[index + 1];
      return {
        valuation,
        icon: KIND_ICONS[valuation.kind],
        change: previous ? valuation.amount - previous.amount : 0,
      };
    });
  });
}
