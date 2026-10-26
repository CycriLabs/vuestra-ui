import { Component, inject } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { RadioButton, RadioGroup } from '@eam-js/components/radio-group';
import {
  Select,
  SelectLabelDef,
  SelectOptionDef,
} from '@eam-js/components/select';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { EarningsScopes } from '@eam-js/finances/api';
import { DateRange, DateRangeFilterComponent } from '@eam-js/finances/ui';
import { EarningsPeriods } from './earnings-params';
import { EarningsStore } from './earnings-store';

/**
 * Filters of the earnings page: list or month view, scope, period and the
 * range of the list.
 */
@Component({
  selector: 'earnings-filters',
  imports: [
    Button,
    DateRangeFilterComponent,
    RadioButton,
    RadioGroup,
    Select,
    SelectLabelDef,
    SelectOptionDef,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-earnings'">
      <span class="sr-only" id="earnings-view">{{ t('view') }}</span>
      <vx-radio-group
        ariaLabelledby="earnings-view"
        orientation="horizontal"
        [value]="store.view()"
        (valueChange)="store.setView($event === 'month' ? 'month' : 'list')"
      >
        <vx-radio-button value="list">{{ t('views.list') }}</vx-radio-button>
        <vx-radio-button value="month">
          {{ t('views.month') }}
        </vx-radio-button>
      </vx-radio-group>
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
