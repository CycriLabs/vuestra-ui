import { Component, computed, inject, input, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FieldTree, FormField } from '@angular/forms/signals';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { Button } from '@eam-js/components/button';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { Select } from '@eam-js/components/select';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import { ExchangeRateSources } from '@eam-js/finances/api';
import { CurrencySelect } from '@eam-js/finances/ui';
import { ExchangeRateFilter } from './exchange-rates.store';

/**
 * Filters the exchange rates by currency pair, a range of the dates they are
 * valid from and their source. Every change applies at once.
 */
@Component({
  selector: 'exchange-rate-filter-bar',
  imports: [
    MatDatepickerModule,
    FormField,
    Button,
    CurrencySelect,
    FormFieldImports,
    Icon,
    Input,
    Select,
    TranslocoDirective,
  ],
  // the columns follow the width of the content area, not the viewport, as
  // the page sits between the navigation and the settings menu
  host: { class: '@container block' },
  template: `
    <form
      *transloco="let t; prefix: 'finances.sec-exchange-rates'"
      class="grid grid-cols-1 items-start gap-3 @lg:grid-cols-2 @3xl:grid-cols-3 @6xl:grid-cols-[repeat(5,minmax(0,1fr))_auto]"
      role="search"
      [attr.aria-label]="t('filters')"
      (submit)="$event.preventDefault()"
    >
      <vx-form-field>
        <label for="exchange-rate-filter-from" vxLabel>
          {{ t('from-currency') }}
        </label>
        <currency-select
          clearable
          id="exchange-rate-filter-from"
          [ariaLabel]="t('from-currency')"
          [formField]="filter().fromCurrency"
          [placeholder]="t('any-currency')"
        />
      </vx-form-field>
      <vx-form-field>
        <label for="exchange-rate-filter-to" vxLabel>
          {{ t('to-currency') }}
        </label>
        <currency-select
          clearable
          id="exchange-rate-filter-to"
          [ariaLabel]="t('to-currency')"
          [formField]="filter().toCurrency"
          [placeholder]="t('any-currency')"
        />
      </vx-form-field>
      <vx-form-field>
        <label for="exchange-rate-filter-start" vxLabel>
          {{ t('filter-start-date') }}
        </label>
        <input
          id="exchange-rate-filter-start"
          vxInput
          [formField]="filter().startDate"
          [matDatepicker]="startPicker"
        />
        <mat-datepicker-toggle matIconSuffix [for]="startPicker" />
        <mat-datepicker #startPicker />
      </vx-form-field>
      <vx-form-field>
        <label for="exchange-rate-filter-end" vxLabel>
          {{ t('filter-end-date') }}
        </label>
        <input
          id="exchange-rate-filter-end"
          vxInput
          [formField]="filter().endDate"
          [matDatepicker]="endPicker"
        />
        <mat-datepicker-toggle matIconSuffix [for]="endPicker" />
        <mat-datepicker #endPicker />
      </vx-form-field>
      <vx-form-field>
        <label for="exchange-rate-filter-source" vxLabel>
          {{ t('source') }}
        </label>
        <vx-select
          bindLabel="label"
          bindValue="value"
          id="exchange-rate-filter-source"
          [ariaLabel]="t('source')"
          [formField]="filter().source"
          [items]="sources()"
          [placeholder]="t('any-source')"
          [searchable]="false"
        />
      </vx-form-field>
      <button
        class="@lg:mt-7"
        type="button"
        variant="outline"
        vx-button
        [disabled]="!filtered()"
        (click)="resetFilter.emit()"
      >
        <vx-icon>filter_alt_off</vx-icon>
        {{ t('reset-filters') }}
      </button>
    </form>
  `,
  providers: [provideDateFnsAdapter()],
})
export class ExchangeRateFilterBar {
  private readonly transloco = inject(TranslocoService);
  private readonly lang = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });

  readonly filter = input.required<FieldTree<ExchangeRateFilter>>();
  /** Whether any filter is set. */
  readonly filtered = input(false);

  readonly resetFilter = output<void>();

  protected readonly sources = computed(() => {
    // translated again when the language changes
    this.lang();
    return ExchangeRateSources.map(value => ({
      value,
      label: this.transloco.translate(
        `finances.sec-exchange-rates.sources.${value}`
      ),
    }));
  });
}
