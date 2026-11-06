import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NotificationBox } from '@vuestra/components/notification';
import { TranslocoDirective, TranslocoPipe } from '@vuestra/core/i18n';
import { SlotCapacityDto } from '@vuestra/persons/api';
import { BookingBlock } from './desk-booking-model';

/**
 * The booking policies of the selected day and slot: why no desk can be
 * booked, e.g. a closure or a reached limit, otherwise the desks left under
 * the capacity cap and the own upcoming bookings against the limit.
 */
@Component({
  selector: 'desk-booking-policies',
  imports: [NotificationBox, RouterLink, TranslocoDirective, TranslocoPipe],
  template: `
    <ng-container *transloco="let t; prefix: 'persons.deskBooking'">
      @if (block(); as block) {
        <vx-notification-box type="warning">
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
            @switch (block.reason) {
              @case ('weekday') {
                <span>
                  {{
                    t('blocked.weekday', {
                      weekday:
                        ('persons.floorPlanDialog.weekdays.' + block.weekday
                        | transloco),
                    })
                  }}
                </span>
              }
              @case ('closed') {
                <span>
                  @if (block.closure.reason) {
                    {{
                      t('blocked.closedBecause', {
                        reason: block.closure.reason,
                      })
                    }}
                  } @else {
                    {{ t('blocked.closed') }}
                  }
                </span>
              }
              @case ('capacity') {
                <span>
                  {{
                    t('blocked.capacity', {
                      capacity: block.capacity.capacity,
                    })
                  }}
                </span>
              }
              @case ('limit') {
                <span>
                  {{
                    t('blocked.limit', {
                      upcoming: block.upcoming,
                      max: block.max,
                    })
                  }}
                </span>
                <a class="font-medium underline" routerLink="../bookings">
                  {{ t('myBookings') }}
                </a>
              }
            }
          </div>
        </vx-notification-box>
      } @else if (capacity() || maxUpcomingBookings()) {
        <ul
          class="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-sm"
          [attr.aria-label]="t('policies')"
        >
          @if (capacity(); as capacity) {
            <li>
              {{
                t('capacityLeft', {
                  free: capacity.free,
                  capacity: capacity.capacity,
                })
              }}
            </li>
          }
          @if (maxUpcomingBookings()) {
            <li>
              {{
                t('upcomingBookings', {
                  upcoming: upcomingBookings(),
                  max: maxUpcomingBookings(),
                })
              }}
            </li>
          }
        </ul>
      }
    </ng-container>
  `,
})
export class DeskBookingPolicies {
  /** Why the slot cannot be booked, if so. */
  readonly block = input<BookingBlock | null>(null);
  /** The capacity of the slot, if the floor plan caps it. */
  readonly capacity = input<SlotCapacityDto | null>(null);
  /** The limit of upcoming bookings per person; 0 is unlimited. */
  readonly maxUpcomingBookings = input(0);
  readonly upcomingBookings = input(0);
}
