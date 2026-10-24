import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { Icon } from '@eam-js/components/icon';
import { ApiErrorBox } from '@eam-js/components/notification';
import {
  CellDef,
  DataTable,
  TableColumn,
  templateColumn,
  textColumn,
} from '@eam-js/components/table';
import { Tag } from '@eam-js/components/tag';
import {
  TranslocoDirective,
  TranslocoPipe,
  TranslocoService,
} from '@eam-js/core/i18n';
import { TranslocoLocaleService } from '@eam-js/core/l10n';
import {
  DeskBookingDto,
  DeskBookingSlot,
  DeskBookingSlotMapping,
} from '@eam-js/persons/api';
import { parseISO } from 'date-fns';
import { DESK_BOOKING_PARAMS } from './desk-booking-store';
import { MyDeskBookingsStore } from './my-desk-bookings-store';

const I18N = 'persons.myDeskBookings';

/**
 * The upcoming desk bookings of the current person: date, slot,
 * organization, floor plan and desk, a link to the plan on that date and
 * cancelling after a confirmation.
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
    Icon,
    Tag,
  ],
  template: `
    <vx-card
      *transloco="let t; prefix: 'persons.myDeskBookings'"
      class="gap-4 py-4"
      role="region"
      [attr.aria-label]="t('title')"
    >
      <vx-card-header class="px-4">
        <vx-card-title>{{ t('title') }}</vx-card-title>
      </vx-card-header>

      @if (store.bookingsQuery.isError()) {
        <vx-card-content class="px-4">
          <vx-api-error-box [query]="store.bookingsQuery" />
        </vx-card-content>
      } @else {
        <vx-data-table
          [columns]="columns"
          [data]="store.bookings()"
          [emptyLabel]="I18N + '.empty'"
          [loading]="store.bookingsQuery.isPending()"
          [loadingLabel]="I18N + '.loading'"
          [paginate]="false"
          [rowId]="rowId"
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
            <div class="flex justify-end gap-1">
              <a
                size="sm"
                variant="outline"
                vx-button
                [queryParams]="planParams(booking)"
                [routerLink]="[]"
              >
                <vx-icon>map</vx-icon> {{ t('openPlan') }}
              </a>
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
                [disabled]="store.cancelMutation.isPending()"
                (click)="onCancel(booking)"
              >
                {{ t('cancel') }}
              </button>
            </div>
          </ng-template>
        </vx-data-table>
      }
    </vx-card>
  `,
  providers: [MyDeskBookingsStore],
})
export class MyDeskBookings {
  private readonly transloco = inject(TranslocoService);
  private readonly localeService = inject(TranslocoLocaleService);
  protected readonly store = inject(MyDeskBookingsStore);

  protected readonly I18N = I18N;
  protected readonly columns: TableColumn<DeskBookingDto>[] = [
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
    templateColumn<DeskBookingDto>('actions', `${I18N}.actions`, {
      align: 'end',
    }),
  ];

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
