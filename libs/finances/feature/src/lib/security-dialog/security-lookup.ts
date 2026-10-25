import { Component, inject, model, signal } from '@angular/core';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
import { FormFieldImports } from '@eam-js/components/form-field';
import { SelectLabelDef, SelectOptionDef } from '@eam-js/components/select';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import { InstrumentDto } from '@eam-js/finances/api';
import { MarketDataApiService } from '@eam-js/finances/data-access';
import { SecurityAvatar } from '@eam-js/finances/ui';
import { lastValueFrom, of } from 'rxjs';
import { applyInstrument, SecurityModel } from './security-model';

const EMPTY_COLLECTION = {
  data: [],
  meta: { count: 0, filterCount: 0, totalCount: 0 },
};

/**
 * Looks up a security at the market data provider to fill in the fields of a
 * new one. The selected instrument is applied right away, then once more with
 * its details, e.g. currency, country and current price, which the search may
 * lack. If they can't be loaded, the search result has to do; the fields stay
 * editable.
 */
@Component({
  selector: 'security-lookup',
  imports: [
    CollectionSelectComponent,
    FormFieldImports,
    SecurityAvatar,
    SelectLabelDef,
    SelectOptionDef,
    TranslocoDirective,
  ],
  template: `
    <vx-form-field *transloco="let t; prefix: 'finances.sec-investments'">
      <label for="security-lookup" vxLabel>{{ t('lookup') }}</label>
      <vx-collection-select
        id="security-lookup"
        [dataLoader]="loader"
        [placeholder]="t('lookup-placeholder')"
        (selectedItems)="onSelect($event)"
      >
        <ng-template let-item vxSelectLabel>
          {{ item.symbol }} · {{ item.name }}
        </ng-template>
        <ng-template let-item vxSelectOption>
          <span class="flex items-center gap-2">
            <security-avatar size="s" [security]="item" />
            <span class="flex flex-col">
              <span class="font-medium">
                {{ item.symbol }}
                <span class="font-normal">{{ item.name }}</span>
              </span>
              <span class="vx-text-muted-xs">{{ describe(item) }}</span>
            </span>
          </span>
        </ng-template>
      </vx-collection-select>
      <vx-hint>
        {{ t(loading() ? 'lookup-loading' : 'lookup-hint') }}
      </vx-hint>
    </vx-form-field>
  `,
})
export class SecurityLookup {
  private readonly service = inject(MarketDataApiService);
  private readonly transloco = inject(TranslocoService);

  /** The security to fill in. */
  readonly security = model.required<SecurityModel>();

  /** Whether the details of the selected instrument are being loaded. */
  protected readonly loading = signal(false);
  /** The latest selected symbol; details of earlier ones are dropped. */
  private selected?: string;

  /** Instruments matching the search; the provider has no paging. */
  protected readonly loader: DataLoader<InstrumentDto> = params => {
    const filter = (params as { filter?: { value?: string }[] }).filter;
    const search = filter?.[0]?.value?.trim();
    if (params.$skip || !search) {
      return of(EMPTY_COLLECTION);
    }
    return this.service.searchInstruments(search);
  };

  /** Exchange and type of an instrument, e.g. "XETRA · Stock". */
  protected describe(instrument: InstrumentDto): string {
    const type = instrument.assetSubClass
      ? `asset-sub-classes.${instrument.assetSubClass}`
      : instrument.assetClass && `asset-classes.${instrument.assetClass}`;
    return [
      instrument.exchangeName ?? instrument.exchangeOperatingMic,
      type && this.transloco.translate(`finances.sec-investments.${type}`),
    ]
      .filter(Boolean)
      .join(' · ');
  }

  async onSelect(instrument: InstrumentDto | null) {
    this.selected = instrument?.symbol;
    if (!instrument) {
      this.loading.set(false);
      return;
    }
    // the price of an earlier selected instrument doesn't apply; the search
    // has none, the details may
    this.security.update(security => ({ ...security, price: null }));
    this.apply(instrument);
    this.loading.set(true);
    try {
      const details = await lastValueFrom(
        this.service.readInstrument(instrument.symbol)
      );
      if (this.selected === instrument.symbol) {
        this.apply(details);
      }
    } catch {
      // keep the search result
    } finally {
      if (this.selected === instrument.symbol) {
        this.loading.set(false);
      }
    }
  }

  private apply(instrument: InstrumentDto) {
    this.security.update(security => applyInstrument(security, instrument));
  }
}
