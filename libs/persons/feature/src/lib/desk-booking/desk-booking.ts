import {
  Component,
  computed,
  inject,
  linkedSignal,
  untracked,
} from '@angular/core';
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
  DeskAvailabilityDto,
  DeskBookingSlot,
  DeskBookingSlotMapping,
  DeskSuggestionDto,
} from '@vuestra/persons/api';
import { truthy } from '@vuestra/utilities/rxjs';
import {
  bookingPlan,
  deskList,
  DeskState,
  personName,
  typeKey,
} from './desk-booking-model';
import { DeskBookingFilterButton } from './desk-booking-filter-button';
import { DeskBookingFilters } from './desk-booking-filters';
import { DeskBookingPolicies } from './desk-booking-policies';
import { DeskBookingStore } from './desk-booking-store';
import { DeskBookingToolbar } from './desk-booking-toolbar';
import { DeskDetails } from './desk-details';
import { DeskList } from './desk-list';
import { DeskStateIcon } from './desk-state-icon';
import { DeskSuggestions } from './desk-suggestions';
import { RoomTimeline, TimelineOpen, TimelinePick } from './room-timeline';
import { timelineRows, timelineTicks } from './room-timeline-model';

const I18N = 'persons.deskBooking';

const LEGEND: DeskState[] = ['free', 'partly', 'booked', 'mine', 'inactive'];

/**
 * Desk booking: pick organization, floor plan, date and slot, see the desks
 * on the plan colored as free, partly booked, booked by others, booked by me,
 * booked by a favourite colleague or inactive, select one to see who booked
 * it and book or cancel. Free desks near favourite colleagues are suggested.
 */
@Component({
  selector: 'desk-booking',
  imports: [
    RouterLink,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    DeskBookingFilterButton,
    DeskBookingPolicies,
    DeskBookingToolbar,
    DeskDetails,
    DeskList,
    DeskStateIcon,
    DeskSuggestions,
    EmptyState,
    RoomTimeline,
    VpFloorViewer,
    FeatureShellActions,
    Icon,
    SkeletonComponent,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons.deskBooking'">
      <ng-container *vxShellActions>
        @if (store.organization(); as organization) {
          <a
            variant="outline"
            vx-button
            [queryParams]="findDeskParams()"
            [routerLink]="['..', organization.id, 'find-desk']"
          >
            <vx-icon>search</vx-icon> {{ t('findDesk') }}
          </a>
        }
        <a routerLink="../bookings" variant="outline" vx-button>
          <vx-icon>event_note</vx-icon> {{ t('myBookings') }}
        </a>
        <a
          data-test="office-presence"
          routerLink="../office"
          variant="outline"
          vx-button
          [queryParams]="officeParams()"
        >
          <vx-icon>groups</vx-icon> {{ t('office') }}
        </a>
        <button
          variant="outline"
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
          } @else if (store.isRoom()) {
            <desk-booking-policies [block]="store.roomBlock()" />
            <room-timeline
              [canOpenAll]="store.isAdmin()"
              [rows]="roomRows()"
              [ticks]="roomTicks()"
              [(selectedMarker)]="selectedMarker"
              (open)="onOpenRoom($event)"
              (pick)="onPickRoom($event)"
            />
            <vp-floor-viewer
              class="min-h-[24rem]"
              [imageResolver]="store.resolveImage"
              [plan]="plan()"
              [(selectedMarker)]="selectedMarker"
            />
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
              @for (state of legend(); track state) {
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
                @if (store.parkingOffer()) {
                  <div
                    class="bg-muted/40 flex flex-col gap-2 rounded-md border p-3 text-sm"
                    data-test="parking-offer"
                    role="status"
                  >
                    <p class="flex items-center gap-2 font-medium">
                      <vx-icon>local_parking</vx-icon>
                      {{ t('parkingOffer.title') }}
                    </p>
                    @if (store.parkingOfferQuery.isPending()) {
                      <vx-skeleton height="1.25rem" width="100%" />
                    } @else if (store.offeredParkingSpace(); as space) {
                      <p>
                        {{
                          t('parkingOffer.text', {
                            number: space.number,
                            floorPlan: space.floorPlanName,
                          })
                        }}
                      </p>
                    } @else {
                      <p>{{ t('parkingOffer.none') }}</p>
                    }
                    <div class="flex flex-wrap gap-2">
                      @if (store.offeredParkingSpace()) {
                        <button
                          data-test="book-parking-offer"
                          size="sm"
                          vx-button
                          [disabled]="store.saving()"
                          (click)="store.bookOfferedParkingSpace()"
                        >
                          {{ t('parkingOffer.book') }}
                        </button>
                        <button
                          data-test="choose-parking-space"
                          size="sm"
                          variant="outline"
                          vx-button
                          (click)="store.chooseParkingSpace()"
                        >
                          {{ t('parkingOffer.choose') }}
                        </button>
                      }
                      <button
                        data-test="dismiss-parking-offer"
                        size="sm"
                        variant="link"
                        vx-button
                        (click)="store.parkingOffer.set(null)"
                      >
                        {{ t('parkingOffer.dismiss') }}
                      </button>
                    </div>
                  </div>
                }
                @if (selectedDesk(); as desk) {
                  <desk-booking-details
                    [blockedSlots]="store.blockedSlots()"
                    [bookingFor]="bookingFor()"
                    [canCancelAll]="store.isAdmin()"
                    [cancellationCutoffDays]="store.cancellationCutoffDays()"
                    [date]="store.date()"
                    [definitions]="filters.definitions()"
                    [description]="description(desk.deskId)"
                    [desk]="desk"
                    [favourites]="store.favourites()"
                    [recurringEnabled]="store.recurringEnabled()"
                    [saving]="store.saving()"
                    [slot]="store.slot()"
                    [type]="store.type()"
                    (book)="store.book(desk.deskId, $event)"
                    (cancelBooking)="onCancel($event)"
                    (repeat)="onRepeat(desk, $event)"
                  />
                } @else {
                  <p class="text-muted-foreground text-sm">
                    {{ t(selectDeskKey()) }}
                  </p>
                }
                @if (store.suggestions().length) {
                  <desk-booking-suggestions
                    [suggestions]="store.suggestions()"
                    (selectDesk)="onSuggestion($event)"
                  />
                }
                <desk-booking-list
                  [bookingFor]="bookingFor()"
                  [definitions]="filters.definitions()"
                  [favourites]="store.favourites()"
                  [floors]="desks()"
                  [type]="store.type()"
                  [(selectedMarker)]="selectedMarker"
                >
                  <desk-booking-filter-button />
                </desk-booking-list>
              </div>
            </div>
          }
        </div>
      }
    </ng-container>
  `,
  providers: [DeskBookingStore, DeskBookingFilters],
})
export class DeskBooking {
  private readonly transloco = inject(TranslocoService);
  private readonly confirmationService = inject(ConfirmationService);
  protected readonly store = inject(DeskBookingStore);
  protected readonly filters = inject(DeskBookingFilters);

  /** The desks of the plan that match the property filters. */
  private readonly availability = computed(() =>
    this.filters.filter(this.store.viewedAvailability())
  );

  /**
   * "Booked by a colleague" once the person has favourites, "Not bookable
   * for you" once a desk of the plan is restricted.
   */
  protected readonly legend = computed<DeskState[]>(() => [
    ...LEGEND.slice(0, 4),
    ...(this.store.favourites().size ? ['colleague' as const] : []),
    ...(this.store.availability()?.desks.some(desk => desk.restricted)
      ? ['restricted' as const]
      : []),
    ...LEGEND.slice(4),
  ]);

  /** The free desk search on the date and slot, for the same person. */
  protected readonly findDeskParams = computed(() => ({
    date: this.store.date(),
    slot: this.store.slot(),
    ...(this.store.type() !== 'DESK' ? { type: this.store.type() } : {}),
    ...this.filters.filterParams(),
    ...(this.store.bookingFor()
      ? { person: this.store.bookingFor()?.personId }
      : {}),
  }));

  /** Who is in the office of the organization on the shown day. */
  protected readonly officeParams = computed(() => ({
    organization: this.store.organization()?.id ?? null,
    date: this.store.date(),
  }));

  /** Name of the employee an admin books for. */
  protected readonly bookingFor = computed(() => {
    const employee = this.store.bookingFor();
    return employee ? personName(employee) : null;
  });

  /**
   * The selected desk marker: the desk of the query parameter whenever
   * another floor plan is shown; switching plans clears the parameter.
   */
  protected readonly selectedMarker = linkedSignal<string, string | null>({
    source: () => this.store.floorPlanSummary()?.id ?? '',
    // the desk of the parameter belongs to the floor plan it came with
    computation: () => untracked(this.store.deskParam),
  });

  protected readonly plan = computed(() =>
    bookingPlan(
      this.store.layout(),
      this.availability(),
      this.store.slot(),
      (number, state) =>
        this.transloco.translate(`${I18N}.deskState`, {
          number,
          state: this.stateLabel(state),
        }),
      this.store.favourites(),
      this.store.type()
    )
  );

  protected readonly selectDeskKey = computed(() =>
    typeKey(this.store.type(), 'selectDesk')
  );

  /** The rooms of the plan over its opening hours; none bookable when closed. */
  protected readonly roomRows = computed(() => {
    const { opensAt, closesAt } = this.store.roomHours();
    const rows = timelineRows(
      this.availability()?.desks ?? [],
      opensAt,
      closesAt
    );
    return this.store.roomBlock()
      ? rows.map(row => ({ ...row, cells: [] }))
      : rows;
  });
  protected readonly roomTicks = computed(() => {
    const { opensAt, closesAt } = this.store.roomHours();
    return timelineTicks(opensAt, closesAt);
  });

  /** The desks per floor for the list next to the plan. */
  protected readonly desks = computed(() =>
    deskList(
      this.store.layout(),
      this.availability(),
      this.store.slot(),
      new Map(
        (this.store.floorPlanQuery.data()?.desks ?? []).map(desk => [
          desk.id,
          desk.description,
        ])
      ),
      this.store.favourites()
    )
  );

  protected readonly selectedDesk = computed(() => {
    const markerId = this.selectedMarker();
    return (
      this.availability()?.desks.find(
        desk => desk.markerId === markerId && desk.active
      ) ?? null
    );
  });

  protected description(deskId: string): string | null | undefined {
    return this.store.floorPlanQuery
      .data()
      ?.desks?.find(desk => desk.id === deskId)?.description;
  }

  /** "Booked by me" and "Not bookable for you", or for whom an admin books. */
  protected stateLabel(state: DeskState): string {
    const name = this.bookingFor();
    if (name && (state === 'mine' || state === 'restricted')) {
      const key = state === 'mine' ? 'bookedFor' : 'restrictedFor';
      return this.transloco.translate(`${I18N}.states.${key}`, { name });
    }
    return this.transloco.translate(`${I18N}.states.${state}`);
  }

  /** Shows the suggested desk selected, on its plan. */
  protected onSuggestion({ desk }: DeskSuggestionDto) {
    if (desk.floorPlanId === this.store.floorPlanSummary()?.id) {
      this.selectedMarker.set(desk.markerId);
    } else {
      this.store.selectDesk(desk.floorPlanId, desk.markerId);
    }
  }

  protected onPickRoom({ room, startTime }: TimelinePick) {
    this.selectedMarker.set(room.markerId);
    this.store.openRoomDialog(room, startTime).subscribe();
  }

  protected onOpenRoom({ room, booking }: TimelineOpen) {
    this.selectedMarker.set(room.markerId);
    this.store.openRoomBooking(room, booking).subscribe();
  }

  protected onRepeat(desk: DeskAvailabilityDto, slot: DeskBookingSlot) {
    this.store.openSeriesDialog(desk, slot).subscribe();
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
          person: booking.person ? personName(booking.person) : '',
          desk: this.selectedDesk()?.number,
          slot: this.transloco.translate(DeskBookingSlotMapping[booking.slot]),
        },
      })
      .pipe(truthy())
      .subscribe(() => this.store.cancel(booking.id));
  }
}
