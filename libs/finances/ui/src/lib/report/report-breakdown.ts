import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  TranslocoCurrencyPipe,
  TranslocoPercentPipe,
} from '@vuestra/core/l10n';

/** A total of the breakdown with a readable name. */
export interface BreakdownRow {
  key: string;
  name: string;
  amount: number;
  /** Color of the bar, e.g. the one of a category. */
  color?: string;
  children?: BreakdownRow[];
}

/**
 * Totals as horizontal bars relative to the largest one, with their share of
 * the sum. Rows with children, e.g. subcategories, can be expanded.
 */
@Component({
  selector: 'report-breakdown',
  imports: [
    TranslocoCurrencyPipe,
    NgTemplateOutlet,
    TranslocoPercentPipe,
    Button,
    Icon,
    TranslocoDirective,
  ],
  template: `
    <ul
      *transloco="let t; prefix: 'finances.sec-reports'"
      class="flex flex-col gap-1"
    >
      @for (entry of entries(); track entry.row.key) {
        <li>
          <ng-container
            [ngTemplateOutlet]="rowTemplate"
            [ngTemplateOutletContext]="{ $implicit: entry, nested: false }"
          />
          @if (expanded().has(entry.row.key)) {
            <ul class="mb-1 ml-8 flex flex-col gap-1">
              @for (child of entry.children; track child.row.key) {
                <li>
                  <ng-container
                    [ngTemplateOutlet]="rowTemplate"
                    [ngTemplateOutletContext]="{
                      $implicit: child,
                      nested: true,
                    }"
                  />
                </li>
              }
            </ul>
          }
        </li>
      } @empty {
        <li class="text-muted-foreground py-6 text-center text-xs">
          {{ t('no-data') }}
        </li>
      }

      <ng-template #rowTemplate let-entry let-nested="nested">
        <div
          class="grid grid-cols-[1.75rem_minmax(0,14rem)_1fr_auto] items-center gap-2 py-1"
        >
          @if (entry.children.length) {
            <button
              size="icon-xs"
              variant="none"
              vx-button
              [attr.aria-expanded]="expanded().has(entry.row.key)"
              [attr.aria-label]="t('toggle', { name: entry.row.name })"
              (click)="toggle(entry.row.key)"
            >
              <vx-icon class="text-base!">
                {{
                  expanded().has(entry.row.key)
                    ? 'expand_more'
                    : 'chevron_right'
                }}
              </vx-icon>
            </button>
          } @else {
            <span></span>
          }
          <span class="truncate text-sm" [class.text-muted-foreground]="nested">
            {{ entry.row.name }}
          </span>
          <span class="bg-muted h-2 overflow-hidden rounded-full">
            <span
              class="block h-full rounded-full"
              [style.background-color]="entry.row.color || barColor()"
              [style.width.%]="entry.width"
            ></span>
          </span>
          <span class="flex items-baseline gap-2 tabular-nums">
            <span class="text-sm font-medium">
              {{
                entry.row.amount | translocoCurrency: 'symbol' : {} : currency()
              }}
            </span>
            <span class="text-muted-foreground w-12 text-right text-xs">
              {{ entry.share | translocoPercent: { maximumFractionDigits: 0 } }}
            </span>
          </span>
        </div>
      </ng-template>
    </ul>
  `,
})
export class ReportBreakdown {
  readonly rows = input.required<BreakdownRow[]>();
  readonly currency = input.required<string>();
  /** Bar color of rows without their own color. */
  readonly barColor = input('var(--color-primary)');

  protected readonly expanded = signal(new Set<string>());

  protected readonly entries = computed(() => {
    const rows = this.rows().filter(row => row.amount > 0);
    const max = Math.max(0, ...rows.map(row => row.amount));
    const sum = rows.reduce((total, row) => total + row.amount, 0);
    const entry = (row: BreakdownRow) => ({
      row,
      width: max ? (row.amount / max) * 100 : 0,
      share: sum ? row.amount / sum : 0,
    });
    return rows.map(row => ({
      ...entry(row),
      children: (row.children ?? [])
        .filter(child => child.amount > 0)
        .map(entry)
        .map(child => ({ ...child, children: [] })),
    }));
  });

  toggle(key: string) {
    this.expanded.update(keys => {
      const next = new Set(keys);
      if (!next.delete(key)) {
        next.add(key);
      }
      return next;
    });
  }
}
