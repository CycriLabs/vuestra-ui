import { Component, computed, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { DatePicker } from '@vuestra/components/date-picker';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Select } from '@vuestra/components/select';
import { SelectButtonImports } from '@vuestra/components/select-button';
import {
  TranslocoDirective,
  TranslocoPipe,
  TranslocoService,
} from '@vuestra/core/i18n';
import {
  DeskBookingSlot,
  DeskBookingSlotMapping,
  DeskType,
  DeskTypeIcons,
  DeskTypeMapping,
} from '@vuestra/persons/api';
import { addDays, parseISO } from 'date-fns';
import { DESK_BOOKING_SLOTS, isoDate, personName } from './desk-booking-model';
import { DeskBookingStore } from './desk-booking-store';

/**
 * What the desk booking page shows: organization, desk type, floor plan, date
 * and slot, and for admins and owners the employee to book for.
 */
@Component({
  selector: 'desk-booking-toolbar',
  imports: [
    Button,
    DatePicker,
    FormFieldImports,
    Icon,
    Select,
    SelectButtonImports,
    TranslocoDirective,
    TranslocoPipe,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons.deskBooking'">
      <div class="flex flex-wrap items-end gap-3">
        @if (organizationOptions().length > 1) {
          <vx-form-field class="w-64">
            <label for="desk-booking-organization" vxLabel>
              {{ t('organization') }}
            </label>
            <vx-select
              bindLabel="label"
              bindValue="value"
              id="desk-booking-organization"
              [clearable]="false"
              [items]="organizationOptions()"
              [value]="store.organization()?.id ?? null"
              (valueChange)="onOrganization($event)"
            />
          </vx-form-field>
        }
        @if (store.types().length > 1) {
          <vx-form-field>
            <span id="desk-booking-type-label" vxLabel>{{ t('type') }}</span>
            <vx-select-button
              aria-labelledby="desk-booking-type-label"
              class="flex-wrap"
              id="desk-booking-type"
              [value]="store.type()"
              (valueChange)="onType($any($event))"
            >
              @for (type of store.types(); track type) {
                <vx-select-button-option
                  [icon]="typeIcons[type]"
                  [value]="type"
                >
                  {{ typeLabels[type] | transloco }}
                </vx-select-button-option>
              }
            </vx-select-button>
          </vx-form-field>
        }
        @if (floorPlanOptions().length) {
          <vx-form-field class="w-72">
            <label for="desk-booking-floor-plan" vxLabel>
              {{ t('floorPlan') }}
            </label>
            <vx-select
              bindLabel="label"
              bindValue="value"
              id="desk-booking-floor-plan"
              [clearable]="false"
              [items]="floorPlanOptions()"
              [value]="store.floorPlanSummary()?.id ?? null"
              (valueChange)="onFloorPlan($event)"
            />
          </vx-form-field>
          <vx-form-field class="w-56">
            <label for="desk-booking-date" vxLabel>{{ t('date') }}</label>
            <div class="flex items-center gap-1">
              <vx-date-picker
                id="desk-booking-date"
                [dateFilter]="store.bookableDay"
                [max]="lastDate()"
                [min]="firstDate()"
                [value]="date()"
                (valueChange)="onDate($event)"
              />
            </div>
          </vx-form-field>
          <div class="flex gap-1 pb-0.5">
            <button
              variant="outline"
              vx-button
              [attr.aria-label]="t('previousDay')"
              [disabled]="store.date() <= store.firstDate()"
              (click)="shiftDate(-1)"
            >
              <vx-icon>chevron_left</vx-icon>
            </button>
            <button
              variant="outline"
              vx-button
              [attr.aria-label]="t('nextDay')"
              [disabled]="store.date() >= store.lastDate()"
              (click)="shiftDate(1)"
            >
              <vx-icon>chevron_right</vx-icon>
            </button>
          </div>
          @if (!store.isRoom()) {
            <vx-form-field class="w-48">
              <label for="desk-booking-slot" vxLabel>{{ t('slot') }}</label>
              <vx-select
                bindLabel="label"
                bindValue="value"
                id="desk-booking-slot"
                [clearable]="false"
                [items]="slotOptions()"
                [searchable]="false"
                [value]="store.slot()"
                (valueChange)="onSlot($event)"
              />
            </vx-form-field>
          }
        }
        @if (store.isAdmin()) {
          <vx-form-field class="w-56">
            <label for="desk-booking-person" vxLabel>
              {{ t('bookFor') }}
            </label>
            <vx-select
              bindLabel="label"
              bindValue="value"
              id="desk-booking-person"
              [items]="personOptions()"
              [placeholder]="t('bookForMe')"
              [value]="store.bookingFor()?.personId ?? null"
              (valueChange)="onPerson($event)"
            />
          </vx-form-field>
        }
      </div>
      @if (bookingFor(); as name) {
        <p class="text-muted-foreground text-sm">
          {{ t('bookingForHint', { name }) }}
        </p>
      }
    </ng-container>
  `,
  host: { class: 'flex flex-col gap-2' },
})
export class DeskBookingToolbar {
  private readonly transloco = inject(TranslocoService);
  protected readonly store = inject(DeskBookingStore);
  protected readonly typeIcons = DeskTypeIcons;
  protected readonly typeLabels = DeskTypeMapping;

  protected readonly organizationOptions = computed(() =>
    this.store.organizations().map(organization => ({
      value: organization.id,
      label: organization.name,
    }))
  );
  protected readonly floorPlanOptions = computed(() =>
    this.store.floorPlans().map(floorPlan => ({
      value: floorPlan.id,
      label: `${floorPlan.name} · ${floorPlan.building}`,
    }))
  );
  protected readonly slotOptions = computed(() =>
    DESK_BOOKING_SLOTS.map(slot => ({
      value: slot,
      label: this.transloco.translate(DeskBookingSlotMapping[slot]),
    }))
  );
  protected readonly personOptions = computed(() =>
    this.store.employees().map(employee => ({
      value: employee.personId,
      label: personName(employee),
    }))
  );
  /** Name of the employee an admin books for. */
  protected readonly bookingFor = computed(() => {
    const employee = this.store.bookingFor();
    return employee ? personName(employee) : null;
  });

  protected readonly date = computed(() => parseISO(this.store.date()));
  protected readonly firstDate = computed(() =>
    parseISO(this.store.firstDate())
  );
  protected readonly lastDate = computed(() => parseISO(this.store.lastDate()));

  protected onOrganization(organizationId: string | null) {
    if (organizationId) this.store.selectOrganization(organizationId);
  }

  protected onType(type: DeskType | null) {
    if (type) this.store.selectType(type);
  }

  protected onFloorPlan(floorPlanId: string | null) {
    if (floorPlanId) this.store.selectFloorPlan(floorPlanId);
  }

  protected onSlot(slot: DeskBookingSlot | null) {
    if (slot) this.store.selectSlot(slot);
  }

  protected onDate(date: Date | null) {
    if (date) this.store.selectDate(isoDate(date));
  }

  protected shiftDate(days: number) {
    this.store.selectDate(isoDate(addDays(this.date(), days)));
  }

  protected onPerson(personId: string | null) {
    this.store.selectPerson(personId);
  }
}
