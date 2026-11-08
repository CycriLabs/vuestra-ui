import { Component, computed, effect, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { ApiErrorBox } from '@vuestra/components/notification';
import {
  CellDef,
  DataTable,
  TableColumn,
  templateColumn,
  textColumn,
} from '@vuestra/components/table';
import { TabNavImports } from '@vuestra/components/tabs';
import { Tag } from '@vuestra/components/tag';
import { Tooltip } from '@vuestra/components/tooltip';
import {
  TranslocoDirective,
  TranslocoPipe,
  TranslocoService,
} from '@vuestra/core/i18n';
import { TranslocoLocaleService } from '@vuestra/core/l10n';
import {
  DeskBookingDto,
  DeskBookingSlot,
  DeskBookingSlotMapping,
  DeskTypeIcons,
  DeskTypeMapping,
} from '@vuestra/persons/api';
import { parseISO } from 'date-fns';
import { rangeLabel } from '../desk-booking/room-timeline-model';
import { DeskBookingActions } from '../desk-booking-changes/desk-booking-actions';
import { personName } from '../desk-booking/desk-booking-model';
import { DESK_BOOKING_PARAMS } from '../desk-booking/desk-booking-store';
import { BOOKING_STATUS_PATHS } from '../my-desk-bookings/my-desk-bookings-store';
import { OrganizationDeskBookingsFilterBar } from './organization-desk-bookings-filter-bar';
import {
  ORGANIZATION_DESK_BOOKINGS_PARAMS,
  OrganizationDeskBookingsStore,
} from './organization-desk-bookings-store';

const I18N = 'persons.organizationDeskBookings';

/**
 * All desk bookings of an organization for its admins and owners: upcoming
 * and completed ones as tabs, filtered and paged, with who booked them for
 * whom. Upcoming bookings link to the plan and can be cancelled after a
 * confirmation naming the person; the filtered bookings export as CSV.
 * Employees are sent back to the organization.
 */
@Component({
  selector: 'organization-desk-bookings',
  imports: [
    ApiErrorBox,
    Button,
    CardImports,
    CellDef,
    DataTable,
    FeatureShellActions,
    Icon,
    LoadingButtonDirective,
    MenuImports,
    OrganizationDeskBookingsFilterBar,
    RouterLink,
    TabNavImports,
    Tag,
    Tooltip,
    TranslocoDirective,
    TranslocoPipe,
  ],
  template: `
    <ng-container
      *transloco="let t; prefix: 'persons.organizationDeskBookings'"
    >
      <ng-container *vxShellActions>
        <a routerLink="../.." variant="outline" vx-button>
          <vx-icon>arrow_back</vx-icon> {{ store.organization()?.name }}
        </a>
        @if (store.organization()?.status === 'ACTIVE') {
          <a
            routerLink="../../../desk-booking"
            vx-button
            [queryParams]="newBookingParams()"
          >
            <vx-icon>add</vx-icon> {{ t('newBooking') }}
          </a>
        }
        <button
          variant="outline"
          vx-button
          [disabled]="store.exportMutation.isPending() || !store.total()"
          [loading]="store.exportMutation.isPending()"
          (click)="store.export()"
        >
          <vx-icon>download</vx-icon> {{ t('export') }}
        </button>
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('refresh')"
          [disabled]="store.bookingsQuery.isFetching()"
          (click)="store.reload()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
      </ng-container>

      <div class="flex flex-col gap-4">
        <nav vx-tab-nav-bar [attr.aria-label]="t('tabs')">
          <a
            queryParamsHandling="merge"
            vxTabLink
            [queryParams]="resetPage"
            [routerLink]="['..', paths.UPCOMING]"
          >
            {{ t('upcoming') }}
          </a>
          <a
            queryParamsHandling="merge"
            vxTabLink
            [queryParams]="resetPage"
            [routerLink]="['..', paths.COMPLETED]"
          >
            {{ t('completed') }}
          </a>
        </nav>

        <organization-desk-bookings-filter-bar />

        <vx-card class="py-0">
          @if (store.bookingsQuery.isError()) {
            <vx-card-content class="p-4">
              <vx-api-error-box [query]="store.bookingsQuery" />
            </vx-card-content>
          } @else {
            <vx-data-table
              [columns]="columns()"
              [data]="store.bookings()"
              [emptyLabel]="emptyLabel()"
              [loading]="store.bookingsQuery.isFetching()"
              [loadingLabel]="I18N + '.loading'"
              [pageIndex]="store.page()"
              [pageSize]="store.pageSize()"
              [rowId]="rowId"
              [totalItems]="store.total()"
              (stateChange)="store.setTableState($event)"
            >
              <ng-template let-booking vxCellDef="date">
                <span
                  class="flex items-center gap-1 whitespace-nowrap tabular-nums"
                >
                  {{ date(booking) }}
                  @if (booking.seriesId) {
                    <vx-icon
                      data-test="series-occurrence"
                      size="s"
                      [attr.aria-label]="
                        'persons.deskBookingChanges.seriesOccurrence'
                          | transloco
                      "
                      [vxTooltip]="
                        'persons.deskBookingChanges.seriesOccurrence'
                          | transloco
                      "
                    >
                      event_repeat
                    </vx-icon>
                  }
                </span>
              </ng-template>

              <ng-template let-booking vxCellDef="desk">
                <span class="inline-flex items-center gap-1.5">
                  <vx-icon
                    class="text-muted-foreground"
                    size="s"
                    [label]="typeLabel(booking) | transloco"
                    >{{ typeIcon(booking) }}</vx-icon
                  >
                  {{ booking.deskNumber }}
                  @if (booking.title) {
                    <span class="text-muted-foreground truncate">
                      · {{ booking.title }}
                    </span>
                  }
                </span>
              </ng-template>

              <ng-template let-booking vxCellDef="slot">
                @if (booking.startTime) {
                  <vx-tag data-test="room-time">{{
                    timeRange(booking)
                  }}</vx-tag>
                } @else {
                  <vx-tag>{{ slotLabel(booking.slot) | transloco }}</vx-tag>
                }
              </ng-template>

              <ng-template let-booking vxCellDef="person">
                {{ name(booking.person) }}
              </ng-template>

              <ng-template let-booking vxCellDef="createdBy">
                @if (bookedForOthers(booking)) {
                  {{ name(booking.createdBy) }}
                } @else {
                  <span class="text-muted-foreground">{{ t('self') }}</span>
                }
              </ng-template>

              <ng-template let-booking vxCellDef="actions">
                <div class="flex justify-end gap-1">
                  <a
                    routerLink="../../../desk-booking"
                    size="sm"
                    variant="outline"
                    vx-button
                    [queryParams]="planParams(booking)"
                  >
                    <vx-icon>map</vx-icon> {{ t('openPlan') }}
                  </a>
                  <button
                    size="sm"
                    variant="outline"
                    vx-button
                    [attr.aria-label]="
                      t('cancelLabel', {
                        person: name(booking.person),
                        desk: booking.deskNumber,
                        date: date(booking),
                      })
                    "
                    [disabled]="
                      store.cancelMutation.isPending() ||
                      actions.cancelSeriesMutation.isPending()
                    "
                    (click)="onCancel(booking)"
                  >
                    {{ t('cancel') }}
                  </button>
                  <button
                    size="sm"
                    variant="outline"
                    vx-button
                    [attr.aria-label]="
                      t('moreLabel', {
                        person: name(booking.person),
                        desk: booking.deskNumber,
                        date: date(booking),
                      })
                    "
                    [vxMenuTrigger]="bookingMenu"
                  >
                    <vx-icon>more_horiz</vx-icon>
                  </button>
                  <vx-menu #bookingMenu="ngMenu">
                    <ng-template ngMenuContent>
                      <button
                        value="change"
                        vxMenuItem
                        (click)="onChange(booking)"
                      >
                        <vx-icon>edit_calendar</vx-icon>
                        <span>{{
                          'persons.deskBookingChanges.change.action' | transloco
                        }}</span>
                      </button>
                      <button
                        value="download"
                        vxMenuItem
                        (click)="actions.download(booking)"
                      >
                        <vx-icon>download</vx-icon>
                        <span>{{
                          'persons.deskBookingChanges.download' | transloco
                        }}</span>
                      </button>
                      @if (booking.seriesId) {
                        <button
                          value="download-series"
                          vxMenuItem
                          (click)="actions.download(booking, true)"
                        >
                          <vx-icon>event_repeat</vx-icon>
                          <span>{{
                            'persons.deskBookingChanges.downloadSeries'
                              | transloco
                          }}</span>
                        </button>
                      }
                    </ng-template>
                  </vx-menu>
                </div>
              </ng-template>
            </vx-data-table>
          }
        </vx-card>
      </div>
    </ng-container>
  `,
  providers: [OrganizationDeskBookingsStore, DeskBookingActions],
})
export class OrganizationDeskBookings {
  private readonly transloco = inject(TranslocoService);
  private readonly localeService = inject(TranslocoLocaleService);
  protected readonly store = inject(OrganizationDeskBookingsStore);
  protected readonly actions = inject(DeskBookingActions);

  protected readonly I18N = I18N;
  protected readonly paths = BOOKING_STATUS_PATHS;
  /** Switching the tab keeps the filters and shows the first page. */
  protected readonly resetPage = {
    [ORGANIZATION_DESK_BOOKINGS_PARAMS.page]: null,
  };

  private readonly baseColumns: TableColumn<DeskBookingDto>[] = [
    templateColumn<DeskBookingDto>('date', `${I18N}.date`),
    templateColumn<DeskBookingDto>('slot', `${I18N}.slot`),
    textColumn<DeskBookingDto, 'floorPlanName'>(
      'floorPlanName',
      `${I18N}.floorPlan`,
      { sortable: false }
    ),
    templateColumn<DeskBookingDto>('desk', `${I18N}.desk`),
    templateColumn<DeskBookingDto>('person', `${I18N}.person`),
    templateColumn<DeskBookingDto>('createdBy', `${I18N}.createdBy`),
  ];
  /** Only upcoming bookings of active organizations have actions. */
  protected readonly columns = computed(() =>
    this.store.canCancel()
      ? [
          ...this.baseColumns,
          templateColumn<DeskBookingDto>('actions', `${I18N}.actions`, {
            align: 'end',
          }),
        ]
      : this.baseColumns
  );
  protected readonly emptyLabel = computed(() => {
    const kind = this.store.status() === 'UPCOMING' ? 'Upcoming' : 'Completed';
    return `${I18N}.${this.store.hasFilters() ? 'emptyFiltered' : `empty${kind}`}`;
  });

  protected readonly rowId = (booking: DeskBookingDto) => booking.id;

  /** E.g. "09:00–10:30". */
  protected timeRange(booking: DeskBookingDto): string {
    return rangeLabel(booking.startTime, booking.endTime);
  }

  protected typeIcon(booking: DeskBookingDto): string {
    return DeskTypeIcons[booking.deskType ?? 'DESK'];
  }

  protected typeLabel(booking: DeskBookingDto): string {
    return DeskTypeMapping[booking.deskType ?? 'DESK'];
  }

  /** The booking page for the organization and the filtered person. */
  protected readonly newBookingParams = computed(() => ({
    [DESK_BOOKING_PARAMS.organization]: this.store.organizationId(),
    [DESK_BOOKING_PARAMS.person]: this.store.person() || null,
  }));

  constructor() {
    const router = inject(Router);
    const route = inject(ActivatedRoute);
    effect(() => {
      if (this.store.organizationsQuery.isSuccess() && !this.store.isAdmin()) {
        router.navigate(['../..'], { relativeTo: route, replaceUrl: true });
      }
    });
  }

  /** E.g. "Tue, Oct 20, 2026". */
  protected date(booking: DeskBookingDto): string {
    return this.localeService.localizeDate(parseISO(booking.date), undefined, {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  protected name(person: DeskBookingDto['createdBy']): string {
    return person ? personName(person) : '';
  }

  /** Whether someone else made the booking for the person. */
  protected bookedForOthers(booking: DeskBookingDto): boolean {
    return !!booking.createdBy && booking.createdBy.id !== booking.person.id;
  }

  protected slotLabel(slot: DeskBookingSlot): string {
    return DeskBookingSlotMapping[slot];
  }

  /** The booking page on the floor plan and date of the booking. */
  protected planParams(booking: DeskBookingDto): Record<string, string> {
    return {
      [DESK_BOOKING_PARAMS.organization]: booking.organizationId,
      [DESK_BOOKING_PARAMS.floorPlan]: booking.floorPlanId,
      [DESK_BOOKING_PARAMS.date]: booking.date,
      [DESK_BOOKING_PARAMS.slot]: booking.slot,
      ...(booking.deskType && booking.deskType !== 'DESK'
        ? { [DESK_BOOKING_PARAMS.type]: booking.deskType }
        : {}),
    };
  }

  /** A booking of a series asks whether to cancel the whole series. */
  protected onCancel(booking: DeskBookingDto) {
    const seriesId = booking.seriesId;
    if (seriesId) {
      this.actions
        .chooseCancelScope({
          desk: booking.deskNumber,
          date: this.date(booking),
          person: personName(booking.person),
        })
        .subscribe(scope => {
          if (scope === 'series') {
            this.actions.cancelSeries(seriesId);
          } else if (scope === 'occurrence') {
            this.store.cancel(booking);
          }
        });
      return;
    }
    this.store
      .confirmCancel(booking, {
        person: personName(booking.person),
        date: this.date(booking),
        slot: this.transloco.translate(this.slotLabel(booking.slot)),
      })
      .subscribe(() => this.store.cancel(booking));
  }

  protected onChange(booking: DeskBookingDto) {
    this.actions.change(booking, true).subscribe();
  }
}
