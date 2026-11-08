import { Component, input, model, output } from '@angular/core';
import { CardImports } from '@vuestra/components/card';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  DeskAvailabilityBookingDto,
  DeskAvailabilityDto,
} from '@vuestra/persons/api';
import { personName } from './desk-booking-model';
import {
  rangeLabel,
  TimelineBooking,
  TimelineRow,
  TimelineTick,
} from './room-timeline-model';

/** A free time of a room picked on the timeline. */
export interface TimelinePick {
  room: DeskAvailabilityDto;
  startTime: string;
}

/** A booking of a room opened on the timeline. */
export interface TimelineOpen {
  room: DeskAvailabilityDto;
  booking: DeskAvailabilityBookingDto;
}

/**
 * The meeting rooms of a floor plan on a day: one row per room over the
 * opening hours with its booked ranges. A free hour opens the booking dialog
 * from its first free time; own bookings (all for admins) open to change or
 * cancel them, attended ones are marked. Selecting a room shows it on the
 * plan.
 */
@Component({
  selector: 'room-timeline',
  imports: [CardImports, Icon, TranslocoDirective],
  template: `
    <vx-card
      *transloco="let t; prefix: 'persons.deskBooking.timeline'"
      class="gap-3 py-4"
      [attr.aria-label]="t('label')"
    >
      <vx-card-content class="flex flex-col gap-2 px-4">
        @if (!rows().length) {
          <p class="text-muted-foreground text-sm">{{ t('empty') }}</p>
        } @else {
          <div
            class="grid grid-cols-[8rem_minmax(0,1fr)] items-end gap-x-3 text-xs"
          >
            <span></span>
            <div aria-hidden="true" class="text-muted-foreground relative h-4">
              @for (tick of ticks(); track tick.time) {
                <span
                  class="absolute -translate-x-1/2 tabular-nums"
                  [style.left.%]="tick.left"
                  >{{ tick.time }}</span
                >
              }
            </div>
          </div>
          <ul class="flex flex-col gap-1.5">
            @for (row of rows(); track row.room.deskId) {
              <li
                class="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-x-3"
                data-test="timeline-row"
              >
                <button
                  class="hover:bg-muted flex min-w-0 flex-col items-start rounded-md px-2 py-1 text-left text-sm"
                  type="button"
                  [attr.aria-pressed]="selectedMarker() === row.room.markerId"
                  [class.bg-muted]="selectedMarker() === row.room.markerId"
                  (click)="selectedMarker.set(row.room.markerId)"
                >
                  <span class="truncate font-medium">{{
                    row.room.number
                  }}</span>
                  @if (row.room.capacity) {
                    <span class="text-muted-foreground text-xs">
                      {{ t('seats', { capacity: row.room.capacity }) }}
                    </span>
                  }
                </button>
                <div
                  class="bg-muted/40 relative h-10 rounded-md border"
                  [class.opacity-50]="!row.room.active || row.room.restricted"
                >
                  @for (tick of ticks(); track tick.time) {
                    <span
                      aria-hidden="true"
                      class="bg-border absolute inset-y-0 w-px"
                      [style.left.%]="tick.left"
                    ></span>
                  }
                  @for (cell of row.cells; track cell.startTime) {
                    <button
                      class="hover:bg-primary/10 focus-visible:bg-primary/10 absolute inset-y-0 rounded-md"
                      data-test="free-time"
                      type="button"
                      [attr.aria-label]="
                        t('bookAt', {
                          number: row.room.number,
                          time: cell.startTime,
                        })
                      "
                      [style.left.%]="cell.left"
                      [style.width.%]="cell.width"
                      (click)="
                        pick.emit({ room: row.room, startTime: cell.startTime })
                      "
                    ></button>
                  }
                  @for (entry of row.bookings; track entry.booking.id) {
                    <button
                      class="absolute inset-y-1 flex min-w-0 items-center gap-1 overflow-hidden rounded px-1.5 text-left text-xs text-white"
                      data-test="room-booking"
                      type="button"
                      [attr.aria-label]="bookingLabel(entry, t('booked'))"
                      [class.cursor-default]="!canOpen(entry.booking)"
                      [disabled]="!canOpen(entry.booking)"
                      [style.background-color]="color(entry.booking)"
                      [style.left.%]="entry.left"
                      [style.width.%]="entry.width"
                      [title]="bookingLabel(entry, t('booked'))"
                      (click)="
                        open.emit({ room: row.room, booking: entry.booking })
                      "
                    >
                      @if (entry.booking.attending) {
                        <vx-icon size="xs">group</vx-icon>
                      }
                      <span class="truncate">{{
                        name(entry.booking) ?? t('booked')
                      }}</span>
                    </button>
                  }
                </div>
              </li>
            }
          </ul>
        }
      </vx-card-content>
    </vx-card>
  `,
})
export class RoomTimeline {
  readonly rows = input.required<TimelineRow[]>();
  readonly ticks = input<TimelineTick[]>([]);
  /** Admins and owners open the bookings of others as well. */
  readonly canOpenAll = input(false);
  /** The marker of the room shown on the plan. */
  readonly selectedMarker = model<string | null>(null);
  readonly pick = output<TimelinePick>();
  readonly open = output<TimelineOpen>();

  protected canOpen(booking: DeskAvailabilityBookingDto): boolean {
    return booking.mine || this.canOpenAll();
  }

  /** The title, else who booked it, if the person may see it. */
  protected name(booking: DeskAvailabilityBookingDto): string | null {
    return (
      booking.title || (booking.person ? personName(booking.person) : null)
    );
  }

  /** E.g. "09:00–10:00 · Weekly sync". */
  protected bookingLabel(entry: TimelineBooking, booked: string): string {
    return `${rangeLabel(entry.startTime, entry.endTime)} · ${
      this.name(entry.booking) ?? booked
    }`;
  }

  /** Mine in blue, attended in orange, others in red like booked desks. */
  protected color(booking: DeskAvailabilityBookingDto): string {
    if (booking.mine) return '#2563eb';
    if (booking.attending) return '#ea580c';
    return '#dc2626';
  }
}
