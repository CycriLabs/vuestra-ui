import { Component, computed, inject, linkedSignal } from '@angular/core';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { RouterLink } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { EmptyState } from '@eam-js/components/empty-state';
import { VpFloorViewer } from '@eam-js/pro/floor-editor';
import { FormFieldImports } from '@eam-js/components/form-field';
import { FeatureShellActions } from '@eam-js/components/feature-shell-container';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { ApiErrorBox } from '@eam-js/components/notification';
import { Select } from '@eam-js/components/select';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import { DeskBookingSlot, DeskBookingSlotMapping } from '@eam-js/persons/api';
import { addDays, parseISO } from 'date-fns';
import {
  bookingPlan,
  DESK_BOOKING_SLOTS,
  deskList,
  DeskState,
  isoDate,
} from './desk-booking-model';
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
    MatDatepickerModule,
    RouterLink,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    DeskDetails,
    DeskList,
    DeskStateIcon,
    EmptyState,
    VpFloorViewer,
    FormFieldImports,
    FeatureShellActions,
    Icon,
    Input,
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
                  <input
                    id="desk-booking-date"
                    vxInput
                    [matDatepicker]="datepicker"
                    [max]="lastDate()"
                    [min]="firstDate()"
                    [value]="date()"
                    (dateChange)="onDate($event.value)"
                  />
                  <mat-datepicker-toggle matIconSuffix [for]="datepicker" />
                  <mat-datepicker #datepicker />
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
            <ul
              class="vx-text-sm flex flex-wrap gap-x-4 gap-y-1"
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
                    [description]="description(desk.deskId)"
                    [desk]="desk"
                    [saving]="store.saving()"
                    [slot]="store.slot()"
                    (book)="store.book(desk.deskId, $event)"
                    (cancelBooking)="store.cancel($event)"
                  />
                } @else {
                  <p class="vx-text-muted-sm">{{ t('selectDesk') }}</p>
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
  providers: [DeskBookingStore, provideDateFnsAdapter()],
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
