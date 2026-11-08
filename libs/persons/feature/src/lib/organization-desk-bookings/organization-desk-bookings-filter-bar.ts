import { Component, computed, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { DatePicker } from '@vuestra/components/date-picker';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { Select } from '@vuestra/components/select';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import {
  DESK_TYPES,
  DeskBookingSlot,
  DeskBookingSlotMapping,
  DeskType,
  DeskTypeMapping,
} from '@vuestra/persons/api';
import { parseISO } from 'date-fns';
import {
  DESK_BOOKING_SLOTS,
  isoDate,
  personName,
} from '../desk-booking/desk-booking-model';
import { OrganizationDeskBookingsStore } from './organization-desk-bookings-store';

/**
 * Filters of the bookings of an organization: search for desk, floor plan or
 * person, floor plan and its desks, person, date range, slot and desk type.
 */
@Component({
  selector: 'organization-desk-bookings-filter-bar',
  imports: [
    Button,
    DatePicker,
    FormFieldImports,
    Icon,
    Input,
    Select,
    TranslocoDirective,
  ],
  template: `
    <div
      *transloco="let t; prefix: 'persons.organizationDeskBookings.filter'"
      class="flex flex-wrap items-end gap-3"
      role="search"
      [attr.aria-label]="t('label')"
    >
      <vx-form-field class="w-64">
        <label for="organization-desk-bookings-search" vxLabel>
          {{ t('search') }}
        </label>
        <input
          id="organization-desk-bookings-search"
          type="search"
          vxInput
          [placeholder]="t('searchPlaceholder')"
          [value]="store.searchInput()"
          (input)="onSearch($event)"
        />
      </vx-form-field>

      <vx-form-field class="w-56">
        <label for="organization-desk-bookings-person" vxLabel>
          {{ t('person') }}
        </label>
        <vx-select
          bindLabel="label"
          bindValue="value"
          id="organization-desk-bookings-person"
          [items]="personOptions()"
          [placeholder]="t('allPersons')"
          [value]="store.person()"
          (valueChange)="onPerson($event)"
        />
      </vx-form-field>

      <vx-form-field class="w-56">
        <label for="organization-desk-bookings-floor-plan" vxLabel>
          {{ t('floorPlan') }}
        </label>
        <vx-select
          bindLabel="label"
          bindValue="value"
          id="organization-desk-bookings-floor-plan"
          [items]="floorPlanOptions()"
          [placeholder]="t('allFloorPlans')"
          [value]="store.floorPlan()"
          (valueChange)="onFloorPlan($event)"
        />
      </vx-form-field>

      @if (store.floorPlan()) {
        <vx-form-field class="w-36">
          <label for="organization-desk-bookings-desk" vxLabel>
            {{ t('desk') }}
          </label>
          <vx-select
            bindLabel="label"
            bindValue="value"
            id="organization-desk-bookings-desk"
            [items]="deskOptions()"
            [placeholder]="t('allDesks')"
            [value]="store.desk()"
            (valueChange)="onDesk($event)"
          />
        </vx-form-field>
      }

      <vx-form-field class="w-44">
        <label for="organization-desk-bookings-from" vxLabel>
          {{ t('from') }}
        </label>
        <vx-date-picker
          id="organization-desk-bookings-from"
          [max]="to()"
          [value]="from()"
          (valueChange)="store.setFrom(toIso($event))"
        />
      </vx-form-field>

      <vx-form-field class="w-44">
        <label for="organization-desk-bookings-to" vxLabel>
          {{ t('to') }}
        </label>
        <vx-date-picker
          id="organization-desk-bookings-to"
          [min]="from()"
          [value]="to()"
          (valueChange)="store.setTo(toIso($event))"
        />
      </vx-form-field>

      <vx-form-field class="w-40">
        <label for="organization-desk-bookings-slot" vxLabel>
          {{ t('slot') }}
        </label>
        <vx-select
          bindLabel="label"
          bindValue="value"
          id="organization-desk-bookings-slot"
          [items]="slotOptions()"
          [placeholder]="t('allSlots')"
          [searchable]="false"
          [value]="store.slot()"
          (valueChange)="onSlot($event)"
        />
      </vx-form-field>

      <vx-form-field class="w-44">
        <label for="organization-desk-bookings-type" vxLabel>{{
          t('type')
        }}</label>
        <vx-select
          bindLabel="label"
          bindValue="value"
          id="organization-desk-bookings-type"
          [items]="typeOptions()"
          [placeholder]="t('allTypes')"
          [searchable]="false"
          [value]="store.type()"
          (valueChange)="onType($event)"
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
})
export class OrganizationDeskBookingsFilterBar {
  private readonly transloco = inject(TranslocoService);
  protected readonly store = inject(OrganizationDeskBookingsStore);

  protected readonly personOptions = computed(() =>
    this.store.employees().map(employee => ({
      value: employee.personId,
      label: personName(employee),
    }))
  );
  protected readonly floorPlanOptions = computed(() =>
    this.store.floorPlans().map(floorPlan => ({
      value: floorPlan.id,
      label: `${floorPlan.name} · ${floorPlan.building}`,
    }))
  );
  protected readonly deskOptions = computed(() =>
    this.store.desks().map(desk => ({ value: desk.id, label: desk.number }))
  );
  protected readonly slotOptions = computed(() =>
    DESK_BOOKING_SLOTS.map(slot => ({
      value: slot,
      label: this.transloco.translate(DeskBookingSlotMapping[slot]),
    }))
  );
  protected readonly typeOptions = computed(() =>
    DESK_TYPES.map(type => ({
      value: type,
      label: this.transloco.translate(DeskTypeMapping[type]),
    }))
  );

  protected readonly from = computed(() => toDate(this.store.from()));
  protected readonly to = computed(() => toDate(this.store.to()));

  protected onSearch(event: Event) {
    this.store.searchInput.set((event.target as HTMLInputElement).value);
  }

  protected onPerson(person: string | null) {
    this.store.setPerson(person);
  }

  protected onFloorPlan(floorPlan: string | null) {
    this.store.setFloorPlan(floorPlan);
  }

  protected onDesk(desk: string | null) {
    this.store.setDesk(desk);
  }

  protected onType(type: DeskType | null) {
    this.store.setType(type);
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
