import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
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
} from '@vuestra/persons/api';
import { parseISO } from 'date-fns';
import { DESK_BOOKING_PARAMS } from '../desk-booking/desk-booking-store';
import { MyDeskBookingsFilterBar } from './my-desk-bookings-filter-bar';
import {
  BOOKING_STATUS_PATHS,
  MY_DESK_BOOKINGS_PARAMS,
  MyDeskBookingsStore,
} from './my-desk-bookings-store';

const I18N = 'persons.myDeskBookings';

/**
 * The own desk bookings across organizations: upcoming and completed ones as
 * tabs, filtered by the filter bar and paged. Upcoming bookings link to the
 * plan on their date and can be cancelled after a confirmation; completed
 * ones are read-only.
 */
@Component({
  selector: 'my-desk-bookings',
  imports: [
    RouterLink,
    TranslocoDirective,
    TranslocoPipe,
    ApiErrorBox,
    Button,
    CardImports,
    CellDef,
    DataTable,
    FeatureShellActions,
    Icon,
    MyDeskBookingsFilterBar,
    TabNavImports,
    Tag,
    Tooltip,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons.myDeskBookings'">
      <ng-container *vxShellActions>
        <a routerLink="../../desk-booking" vx-button>
          <vx-icon>event_seat</vx-icon> {{ t('bookDesk') }}
        </a>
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

        <my-desk-bookings-filter-bar />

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
                <span class="whitespace-nowrap tabular-nums">
                  {{ date(booking) }}
                </span>
              </ng-template>

              <ng-template let-booking vxCellDef="slot">
                <vx-tag>{{ slotLabel(booking.slot) | transloco }}</vx-tag>
              </ng-template>

              <ng-template let-booking vxCellDef="organization">
                {{ store.organizationName(booking) }}
              </ng-template>

              <ng-template let-booking vxCellDef="actions">
                @if (store.isEditable(booking)) {
                  <div class="flex justify-end gap-1">
                    <a
                      routerLink="../../desk-booking"
                      size="sm"
                      variant="outline"
                      vx-button
                      [queryParams]="planParams(booking)"
                    >
                      <vx-icon>map</vx-icon> {{ t('openPlan') }}
                    </a>
                    <span
                      [vxTooltip]="
                        store.canCancel(booking)
                          ? null
                          : t('cancelUntil', {
                              date: localDate(
                                store.lastCancellationDate(booking)
                              ),
                            })
                      "
                    >
                      <button
                        size="sm"
                        variant="outline"
                        vx-button
                        [attr.aria-label]="
                          t('cancelLabel', {
                            desk: booking.deskNumber,
                            date: date(booking),
                          })
                        "
                        [disabled]="
                          store.cancelMutation.isPending() ||
                          !store.canCancel(booking)
                        "
                        (click)="onCancel(booking)"
                      >
                        {{ t('cancel') }}
                      </button>
                    </span>
                  </div>
                }
              </ng-template>
            </vx-data-table>
          }
        </vx-card>
      </div>
    </ng-container>
  `,
  providers: [MyDeskBookingsStore],
})
export class MyDeskBookings {
  private readonly transloco = inject(TranslocoService);
  private readonly localeService = inject(TranslocoLocaleService);
  protected readonly store = inject(MyDeskBookingsStore);

  protected readonly I18N = I18N;
  protected readonly paths = BOOKING_STATUS_PATHS;
  /** Switching the tab keeps the filters and shows the first page. */
  protected readonly resetPage = { [MY_DESK_BOOKINGS_PARAMS.page]: null };

  private readonly baseColumns: TableColumn<DeskBookingDto>[] = [
    templateColumn<DeskBookingDto>('date', `${I18N}.date`),
    templateColumn<DeskBookingDto>('slot', `${I18N}.slot`),
    templateColumn<DeskBookingDto>('organization', `${I18N}.organization`),
    textColumn<DeskBookingDto, 'floorPlanName'>(
      'floorPlanName',
      `${I18N}.floorPlan`,
      { sortable: false }
    ),
    textColumn<DeskBookingDto, 'deskNumber'>('deskNumber', `${I18N}.desk`, {
      sortable: false,
    }),
  ];
  /** Completed bookings are read-only, so they have no actions. */
  protected readonly columns = computed(() =>
    this.store.status() === 'UPCOMING'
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

  /** E.g. "Tue, Oct 20, 2026". */
  protected date(booking: DeskBookingDto): string {
    return this.localeService.localizeDate(parseISO(booking.date), undefined, {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  /** E.g. "Oct 19, 2026". */
  protected localDate(date: string): string {
    return this.localeService.localizeDate(parseISO(date), undefined, {
      dateStyle: 'medium',
    });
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
    };
  }

  protected onCancel(booking: DeskBookingDto) {
    this.store
      .confirmCancel(booking, {
        date: this.date(booking),
        slot: this.transloco.translate(this.slotLabel(booking.slot)),
      })
      .subscribe(() => this.store.cancel(booking));
  }
}
