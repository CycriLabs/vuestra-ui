import { Component, computed, input, output } from '@angular/core';
import { Tag } from '@eam-js/components/tag';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { ValuationDto, ValuationKind } from '@eam-js/finances/api';
import { TranslocoCurrencyPipe, TranslocoDatePipe } from '@eam-js/core/l10n';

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
          <eamx-icon class="text-on-muted">{{ entry.icon }}</eamx-icon>

          <div class="flex min-w-0 grow flex-col">
            <span class="eamx-text-sm flex items-center gap-2">
              <span class="font-medium">
                {{
                  entry.valuation.date | translocoDate: { dateStyle: 'medium' }
                }}
              </span>
              <eamx-tag>{{ t('kinds.' + entry.valuation.kind) }}</eamx-tag>
            </span>
            @if (entry.valuation.name || entry.valuation.notes) {
              <span class="eamx-text-muted-xs truncate">
                {{ entry.valuation.name }}
                @if (entry.valuation.name && entry.valuation.notes) {
                  ·
                }
                {{ entry.valuation.notes }}
              </span>
            }
          </div>

          <div class="flex shrink-0 flex-col items-end">
            <span class="eamx-text-sm font-medium tabular-nums">
              {{
                entry.valuation.amount
                  | translocoCurrency: 'symbol' : {} : entry.valuation.currency
              }}
            </span>
            @if (entry.change) {
              <span
                class="text-xs tabular-nums"
                [class.text-error]="entry.change < 0"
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
              eamx-button
              size="icon-s"
              variant="none"
              [attr.aria-label]="t('edit')"
              (click)="edit.emit(entry.valuation)"
            >
              <eamx-icon>edit</eamx-icon>
            </button>
            <button
              eamx-button
              size="icon-s"
              variant="none"
              [attr.aria-label]="t('delete')"
              [class.invisible]="entry.valuation.kind === 'OPENING_ANCHOR'"
              [disabled]="entry.valuation.kind === 'OPENING_ANCHOR'"
              (click)="delete.emit(entry.valuation)"
            >
              <eamx-icon>delete</eamx-icon>
            </button>
          </div>
        </li>
      } @empty {
        <li class="eamx-text-muted-xs py-4 text-center">{{ t('empty') }}</li>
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
