import { Component, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import {
  Select,
  SelectLabelDef,
  SelectOptionDef,
} from '@vuestra/components/select';
import { SelectButtonImports } from '@vuestra/components/select-button';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { EarningsScopes } from '@vuestra/finances/api';
import { DateRange, DateRangeFilterComponent } from '@vuestra/finances/ui';
import { EarningsPeriods } from './earnings-params';
import { EarningsStore } from './earnings-store';

/**
 * Filters of the earnings page: list or month view, scope, period and the
 * range of the list.
 */
@Component({
  selector: 'earnings-filters',
  imports: [
    SelectButtonImports,
    Button,
    DateRangeFilterComponent,
    Select,
    SelectLabelDef,
    SelectOptionDef,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-earnings'">
      <vx-select-button
        size="sm"
        [attr.aria-label]="t('view')"
        [value]="store.view()"
        (valueChange)="$event && store.setView($event)"
      >
        <vx-select-button-option value="list">
          {{ t('views.list') }}
        </vx-select-button-option>
        <vx-select-button-option value="month">
          {{ t('views.month') }}
        </vx-select-button-option>
      </vx-select-button>
      <vx-select
        class="w-44"
        data-test="scope"
        size="sm"
        [ariaLabel]="t('scope')"
        [clearable]="false"
        [items]="scopes"
        [searchable]="false"
        [value]="store.scope()"
        (valueChange)="$event && store.setScope($event)"
      >
        <ng-template let-item vxSelectLabel>
          {{ t('scopes.' + item) }}
        </ng-template>
        <ng-template let-item vxSelectOption>
          {{ t('scopes.' + item) }}
        </ng-template>
      </vx-select>
      <vx-select
        class="w-44"
        data-test="period"
        size="sm"
        [ariaLabel]="t('period')"
        [clearable]="false"
        [items]="periods"
        [searchable]="false"
        [value]="store.period()"
        (valueChange)="$event && store.setPeriod($event)"
      >
        <ng-template let-item vxSelectLabel>
          {{ t('periods.' + item) }}
        </ng-template>
        <ng-template let-item vxSelectOption>
          {{ t('periods.' + item) }}
        </ng-template>
      </vx-select>
      @if (store.view() === 'list') {
        <date-range-filter
          [end]="store.to()"
          [start]="store.from()"
          (dateRangeChanged)="onRangeChanged($event)"
        />
        <button
          data-test="reset-range"
          size="sm"
          variant="outline"
          vx-button
          (click)="store.resetRange()"
        >
          {{ t('default-range') }}
        </button>
      }
    </ng-container>
  `,
  host: { class: 'flex flex-wrap items-center gap-3' },
})
export class EarningsFilters {
  protected readonly store = inject(EarningsStore);

  protected readonly scopes = [...EarningsScopes];
  protected readonly periods = EarningsPeriods;

  protected onRangeChanged(range: DateRange) {
    this.store.setRange(range.start, range.end);
  }
}
