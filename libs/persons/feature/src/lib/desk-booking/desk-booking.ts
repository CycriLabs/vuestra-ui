import { DatePicker } from '@vuestra/components/date-picker';
import { Component, computed, inject, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { EmptyState } from '@vuestra/components/empty-state';
import { VpFloorViewer } from '@vuestra/pro/floor-editor';
import { FormFieldImports } from '@vuestra/components/form-field';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { Select } from '@vuestra/components/select';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { DeskBookingSlot, DeskBookingSlotMapping } from '@vuestra/persons/api';
import { addDays, parseISO } from 'date-fns';
import {
  bookingPlan,
  DESK_BOOKING_SLOTS,
  deskList,
  DeskState,
  isoDate,
} from './desk-booking-model';
import { DeskBookingPolicies } from './desk-booking-policies';
import { DeskBookingStore } from './desk-booking-store';
import { DeskDetails } from './desk-details';
import { DeskList } from './desk-list';
import { DeskStateIcon } from './desk-state-icon';

const I18N = 'persons.deskBooking';

const LEGEND: DeskState[] = ['free', 'partly', 'booked', 'mine', 'inactive'];

/**
 * Desk booking: pick organization, floor plan, date and slot, see the desks
 * on the plan colored as free, partly booked, booked by others, booked by me
 * or inactive, select one to see who booked it and book or cancel.
 */
@Component({
  selector: 'desk-booking',
  imports: [
    DatePicker,
    RouterLink,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    DeskBookingPolicies,
    DeskDetails,
    DeskList,
    DeskStateIcon,
    EmptyState,
    VpFloorViewer,
    FormFieldImports,
    FeatureShellActions,
    Icon,
    Select,
    SkeletonComponent,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons.deskBooking'">
      <ng-container *vxShellActions>
        <a routerLink="../bookings" variant="outline" vx-button>
          <vx-icon>event_note</vx-icon> {{ t('myBookings') }}
        </a>
        <button
          vx-button
          [attr.aria-label]="t('refresh')"
          [disabled]="store.availabilityQuery.isFetching()"
          (click)="store.reload()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
      </ng-container>

      @if (store.organizationsQuery.isPending()) {
        <vx-skeleton height="480px" width="100%" />
      } @else if (store.organizationsQuery.isError()) {
        <vx-api-error-box [query]="store.organizationsQuery" />
      } @else if (!store.organization()) {
        <vx-empty-state
          icon="domain"
          [text]="t('noOrganizationsText')"
          [title]="t('noOrganizationsTitle')"
        />
      } @else {
        <div class="flex flex-col gap-4">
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
          </div>

          @if (store.floorPlansQuery.isError()) {
            <vx-api-error-box [query]="store.floorPlansQuery" />
          } @else if (store.floorPlansQuery.isPending()) {
            <vx-skeleton height="480px" width="100%" />
          } @else if (!floorPlanOptions().length) {
            <vx-empty-state
              icon="floor"
              [text]="t('noFloorPlansText')"
              [title]="t('noFloorPlansTitle')"
            />
          } @else if (store.floorPlanQuery.isError()) {
            <vx-api-error-box [query]="store.floorPlanQuery" />
          } @else if (store.availabilityQuery.isError()) {
            <vx-api-error-box [query]="store.availabilityQuery" />
          } @else {
            <desk-booking-policies
              [block]="store.block()"
              [capacity]="store.capacity()"
              [maxUpcomingBookings]="
                store.availability()?.maxUpcomingBookings ?? 0
              "
              [upcomingBookings]="store.availability()?.upcomingBookings ?? 0"
            />
            <ul
              class="flex flex-wrap gap-x-4 gap-y-1 text-sm"
              [attr.aria-label]="t('legend')"
            >
              @for (state of legend; track state) {
                <li class="flex items-center gap-1.5">
                  <desk-state-icon [state]="state" />
                  {{ t('states.' + state) }}
                </li>
              }
            </ul>

            <div
              class="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]"
            >
              <vp-floor-viewer
                class="min-h-[32rem]"
                [imageResolver]="store.resolveImage"
                [plan]="plan()"
                [(selectedMarker)]="selectedMarker"
              />
              <div class="flex flex-col gap-3">
                @if (selectedDesk(); as desk) {
                  <desk-booking-details
                    [blockedSlots]="store.blockedSlots()"
                    [cancellationCutoffDays]="store.cancellationCutoffDays()"
                    [date]="store.date()"
                    [description]="description(desk.deskId)"
                    [desk]="desk"
                    [saving]="store.saving()"
                    [slot]="store.slot()"
                    (book)="store.book(desk.deskId, $event)"
                    (cancelBooking)="store.cancel($event)"
                  />
                } @else {
                  <p class="text-muted-foreground text-sm">
                    {{ t('selectDesk') }}
                  </p>
                }
                <desk-booking-list
                  [floors]="desks()"
                  [(selectedMarker)]="selectedMarker"
                />
              </div>
            </div>
          }
        </div>
      }
    </ng-container>
  `,
  providers: [DeskBookingStore],
})
export class DeskBooking {
  private readonly transloco = inject(TranslocoService);
  protected readonly store = inject(DeskBookingStore);

  protected readonly legend = LEGEND;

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

  protected readonly date = computed(() => parseISO(this.store.date()));
  protected readonly firstDate = computed(() =>
    parseISO(this.store.firstDate())
  );
  protected readonly lastDate = computed(() => parseISO(this.store.lastDate()));

  /** The selected desk marker; cleared when another floor plan is shown. */
  protected readonly selectedMarker = linkedSignal<string, string | null>({
    source: () => this.store.floorPlanSummary()?.id ?? '',
    computation: () => null,
  });

  protected readonly plan = computed(() =>
    bookingPlan(
      this.store.layout(),
      this.store.availability(),
      this.store.slot(),
      (number, state) =>
        this.transloco.translate(`${I18N}.deskState`, {
          number,
          state: this.transloco.translate(`${I18N}.states.${state}`),
        })
    )
  );

  /** The desks per floor for the list next to the plan. */
  protected readonly desks = computed(() =>
    deskList(
      this.store.layout(),
      this.store.availability(),
      this.store.slot(),
      new Map(
        (this.store.floorPlanQuery.data()?.desks ?? []).map(desk => [
          desk.id,
          desk.description,
        ])
      )
    )
  );

  protected readonly selectedDesk = computed(() => {
    const markerId = this.selectedMarker();
    return (
      this.store
        .availability()
        ?.desks.find(desk => desk.markerId === markerId && desk.active) ?? null
    );
  });

  protected description(deskId: string): string | null | undefined {
    return this.store.floorPlanQuery
      .data()
      ?.desks?.find(desk => desk.id === deskId)?.description;
  }

  protected onOrganization(organizationId: string | null) {
    if (organizationId) this.store.selectOrganization(organizationId);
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
}
