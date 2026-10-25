import { Component, computed, inject } from '@angular/core';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { Button } from '@eam-js/components/button';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { Select } from '@eam-js/components/select';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import { DeskBookingSlot, DeskBookingSlotMapping } from '@eam-js/persons/api';
import { parseISO } from 'date-fns';
import {
  DESK_BOOKING_SLOTS,
  isoDate,
} from '../desk-booking/desk-booking-model';
import { MyDeskBookingsStore } from './my-desk-bookings-store';

/**
 * Filters of the own bookings: search for the desk or floor plan,
 * organization, date range and slot.
 */
@Component({
  selector: 'my-desk-bookings-filter-bar',
  imports: [
    MatDatepickerModule,
    TranslocoDirective,
    Button,
    FormFieldImports,
    Icon,
    Input,
    Select,
  ],
  template: `
    <div
      *transloco="let t; prefix: 'persons.myDeskBookings.filter'"
      class="flex flex-wrap items-end gap-3"
      role="search"
      [attr.aria-label]="t('label')"
    >
      <vx-form-field class="w-64">
        <label for="my-desk-bookings-search" vxLabel>{{ t('search') }}</label>
        <input
          id="my-desk-bookings-search"
          type="search"
          vxInput
          [placeholder]="t('searchPlaceholder')"
          [value]="store.searchInput()"
          (input)="onSearch($event)"
        />
      </vx-form-field>

      @if (organizationOptions().length > 1) {
        <vx-form-field class="w-56">
          <label for="my-desk-bookings-organization" vxLabel>
            {{ t('organization') }}
          </label>
          <vx-select
            bindLabel="label"
            bindValue="value"
            id="my-desk-bookings-organization"
            [items]="organizationOptions()"
            [placeholder]="t('allOrganizations')"
            [value]="store.organization()"
            (valueChange)="store.setOrganization($event)"
          />
        </vx-form-field>
      }

      <vx-form-field class="w-44">
        <label for="my-desk-bookings-from" vxLabel>{{ t('from') }}</label>
        <div class="flex items-center gap-1">
          <input
            id="my-desk-bookings-from"
            vxInput
            [matDatepicker]="fromPicker"
            [max]="to()"
            [value]="from()"
            (dateChange)="store.setFrom(toIso($event.value))"
          />
          <mat-datepicker-toggle matIconSuffix [for]="fromPicker" />
          <mat-datepicker #fromPicker />
        </div>
      </vx-form-field>

      <vx-form-field class="w-44">
        <label for="my-desk-bookings-to" vxLabel>{{ t('to') }}</label>
        <div class="flex items-center gap-1">
          <input
            id="my-desk-bookings-to"
            vxInput
            [matDatepicker]="toPicker"
            [min]="from()"
            [value]="to()"
            (dateChange)="store.setTo(toIso($event.value))"
          />
          <mat-datepicker-toggle matIconSuffix [for]="toPicker" />
          <mat-datepicker #toPicker />
        </div>
      </vx-form-field>

      <vx-form-field class="w-40">
        <label for="my-desk-bookings-slot" vxLabel>{{ t('slot') }}</label>
        <vx-select
          bindLabel="label"
          bindValue="value"
          id="my-desk-bookings-slot"
          [items]="slotOptions()"
          [placeholder]="t('allSlots')"
          [searchable]="false"
          [value]="store.slot()"
          (valueChange)="onSlot($event)"
        />
      </vx-form-field>

      @if (store.hasFilters()) {
        <button
          class="mb-0.5"
          variant="link"
          vx-button
          (click)="store.clearFilters()"
        >
          <vx-icon>filter_list_off</vx-icon> {{ t('clear') }}
        </button>
      }
    </div>
  `,
  providers: [provideDateFnsAdapter()],
})
export class MyDeskBookingsFilterBar {
  private readonly transloco = inject(TranslocoService);
  protected readonly store = inject(MyDeskBookingsStore);

  protected readonly organizationOptions = computed(() =>
    this.store.organizations().map(organization => ({
      value: organization.id,
      label: organization.name,
    }))
  );
  protected readonly slotOptions = computed(() =>
    DESK_BOOKING_SLOTS.map(slot => ({
      value: slot,
      label: this.transloco.translate(DeskBookingSlotMapping[slot]),
    }))
  );

  protected readonly from = computed(() => toDate(this.store.from()));
  protected readonly to = computed(() => toDate(this.store.to()));

  protected onSearch(event: Event) {
    this.store.searchInput.set((event.target as HTMLInputElement).value);
  }

  protected onSlot(slot: DeskBookingSlot | null) {
    this.store.setSlot(slot);
  }

  protected toIso(date: Date | null): string | null {
    return date ? isoDate(date) : null;
  }
}

function toDate(value: string | null): Date | null {
  return value ? parseISO(value) : null;
}
