import { Component, computed, inject, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { EmptyState } from '@vuestra/components/empty-state';
import { VpFloorViewer } from '@vuestra/pro/floor-editor';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import {
  DeskAvailabilityBookingDto,
  DeskBookingSlotMapping,
} from '@vuestra/persons/api';
import { truthy } from '@vuestra/utilities/rxjs';
import {
  bookingPlan,
  deskList,
  DeskState,
  personName,
} from './desk-booking-model';
import { DeskBookingPolicies } from './desk-booking-policies';
import { DeskBookingStore } from './desk-booking-store';
import { DeskBookingToolbar } from './desk-booking-toolbar';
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
    RouterLink,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    DeskBookingPolicies,
    DeskBookingToolbar,
    DeskDetails,
    DeskList,
    DeskStateIcon,
    EmptyState,
    VpFloorViewer,
    FeatureShellActions,
    Icon,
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
          <desk-booking-toolbar />

          @if (store.floorPlansQuery.isError()) {
            <vx-api-error-box [query]="store.floorPlansQuery" />
          } @else if (store.floorPlansQuery.isPending()) {
            <vx-skeleton height="480px" width="100%" />
          } @else if (!store.floorPlans().length) {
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
                store.bookingFor()
                  ? 0
                  : (store.availability()?.maxUpcomingBookings ?? 0)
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
                  {{ stateLabel(state) }}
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
                    [bookingFor]="bookingFor()"
                    [canCancelAll]="store.isAdmin()"
                    [cancellationCutoffDays]="store.cancellationCutoffDays()"
                    [date]="store.date()"
                    [description]="description(desk.deskId)"
                    [desk]="desk"
                    [saving]="store.saving()"
                    [slot]="store.slot()"
                    (book)="store.book(desk.deskId, $event)"
                    (cancelBooking)="onCancel($event)"
                  />
                } @else {
                  <p class="text-muted-foreground text-sm">
                    {{ t('selectDesk') }}
                  </p>
                }
                <desk-booking-list
                  [bookingFor]="bookingFor()"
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
  private readonly confirmationService = inject(ConfirmationService);
  protected readonly store = inject(DeskBookingStore);

  protected readonly legend = LEGEND;

  /** Name of the employee an admin books for. */
  protected readonly bookingFor = computed(() => {
    const employee = this.store.bookingFor();
    return employee ? personName(employee) : null;
  });

  /** The selected desk marker; cleared when another floor plan is shown. */
  protected readonly selectedMarker = linkedSignal<string, string | null>({
    source: () => this.store.floorPlanSummary()?.id ?? '',
    computation: () => null,
  });

  protected readonly plan = computed(() =>
    bookingPlan(
      this.store.layout(),
      this.store.viewedAvailability(),
      this.store.slot(),
      (number, state) =>
        this.transloco.translate(`${I18N}.deskState`, {
          number,
          state: this.stateLabel(state),
        })
    )
  );

  /** The desks per floor for the list next to the plan. */
  protected readonly desks = computed(() =>
    deskList(
      this.store.layout(),
      this.store.viewedAvailability(),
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
        .viewedAvailability()
        ?.desks.find(desk => desk.markerId === markerId && desk.active) ?? null
    );
  });

  protected description(deskId: string): string | null | undefined {
    return this.store.floorPlanQuery
      .data()
      ?.desks?.find(desk => desk.id === deskId)?.description;
  }

  /** "Booked by me", or for whom an admin books. */
  protected stateLabel(state: DeskState): string {
    const name = this.bookingFor();
    return state === 'mine' && name
      ? this.transloco.translate(`${I18N}.states.bookedFor`, { name })
      : this.transloco.translate(`${I18N}.states.${state}`);
  }

  /** Bookings of others are cancelled once confirmed, naming the person. */
  protected onCancel(booking: DeskAvailabilityBookingDto) {
    if (booking.mine && !this.bookingFor()) {
      this.store.cancel(booking.id);
      return;
    }
    this.confirmationService
      .open({
        title: `${I18N}.cancelConfirmation.title`,
        message: `${I18N}.cancelConfirmation.message`,
        params: {
          person: personName(booking.person),
          desk: this.selectedDesk()?.number,
          slot: this.transloco.translate(DeskBookingSlotMapping[booking.slot]),
        },
      })
      .pipe(truthy())
      .subscribe(() => this.store.cancel(booking.id));
  }
}
