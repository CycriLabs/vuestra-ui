import { Component, computed, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { PopoverModule } from '@vuestra/components/popover';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { isFilterableProperty } from '@vuestra/properties/api';
import { PropertyFilter } from '@vuestra/properties/ui';
import { DeskBookingFilters } from './desk-booking-filters';

/**
 * "Filter" with the number of active filters, opening the property filters
 * of the booking page in a popover; nothing without filterable properties.
 */
@Component({
  selector: 'desk-booking-filter-button',
  imports: [Button, Icon, PopoverModule, PropertyFilter, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'persons.deskBooking.filters'">
      @if (filterable()) {
        <button
          data-test="desk-property-filters"
          size="sm"
          variant="outline"
          vx-button
          vxPopoverWidth="18rem"
          [vxPopoverTriggerFor]="propertyFilters"
        >
          <vx-icon>filter_list</vx-icon>
          {{
            filters.count()
              ? t('active', { count: filters.count() })
              : t('title')
          }}
        </button>
      }
      <ng-template #propertyFilters>
        <property-filter
          idPrefix="desk-booking-filter"
          [definitions]="filters.definitions()"
          [filters]="filters.filters()"
          (filtersChange)="filters.setFilters($event)"
        />
      </ng-template>
    </ng-container>
  `,
})
export class DeskBookingFilterButton {
  protected readonly filters = inject(DeskBookingFilters);

  protected readonly filterable = computed(() =>
    this.filters.definitions().some(isFilterableProperty)
  );
}
