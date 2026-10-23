import { Component, computed, input, output } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { Icon } from '@eam-js/components/icon';
import { Tag } from '@eam-js/components/tag';
import { TranslocoDirective, TranslocoPipe } from '@eam-js/core/i18n';
import {
  BookingPersonDto,
  DeskAvailabilityDto,
  DeskBookingSlot,
  DeskBookingSlotMapping,
} from '@eam-js/persons/api';
import { freeSlots, sortedBookings } from './desk-booking-model';

/**
 * The selected desk on the booking date: its bookings per slot with the
 * persons who booked them, "Book" for each free slot and "Cancel" for own
 * bookings.
 */
@Component({
  selector: 'desk-booking-details',
  imports: [Button, CardImports, Icon, Tag, TranslocoDirective, TranslocoPipe],
  template: `
    <vx-card
      *transloco="let t; prefix: 'persons.deskBooking'"
      class="gap-3 py-4"
      role="region"
      [attr.aria-label]="t('deskTitle', { number: desk().number })"
    >
      <vx-card-header class="gap-1 px-4">
        <vx-card-title class="flex items-center gap-2">
          <vx-icon>chair</vx-icon>
          {{ t('deskTitle', { number: desk().number }) }}
        </vx-card-title>
        @if (description()) {
          <vx-card-subtitle>{{ description() }}</vx-card-subtitle>
        }
      </vx-card-header>
      <vx-card-content class="flex flex-col gap-3 px-4">
        @if (!desk().active) {
          <vx-tag variant="warning">{{ t('inactive') }}</vx-tag>
          <p class="vx-text-muted-sm">{{ t('inactiveText') }}</p>
        }

        @if (bookings().length) {
          <ul class="flex flex-col gap-2" [attr.aria-label]="t('bookings')">
            @for (booking of bookings(); track booking.id) {
              <li class="flex items-center gap-2">
                <vx-tag [variant]="booking.mine ? 'primary' : 'default'">
                  {{ slotLabel(booking.slot) | transloco }}
                </vx-tag>
                <span class="vx-text-sm grow">
                  {{ booking.mine ? t('bookedByMe') : name(booking.person) }}
                </span>
                @if (booking.mine) {
                  <button
                    size="sm"
                    variant="outline"
                    vx-button
                    [disabled]="saving()"
                    (click)="cancelBooking.emit(booking.id)"
                  >
                    {{ t('cancel') }}
                  </button>
                }
              </li>
            }
          </ul>
        } @else if (desk().active) {
          <p class="vx-text-muted-sm">{{ t('noBookings') }}</p>
        }

        @if (free().length) {
          <div class="flex flex-wrap gap-2">
            @for (free of free(); track free) {
              <button
                size="sm"
                vx-button
                [disabled]="saving()"
                [variant]="free === slot() ? 'default' : 'outline'"
                (click)="book.emit(free)"
              >
                <vx-icon>event_available</vx-icon>
                {{ t('book', { slot: (slotLabel(free) | transloco) }) }}
              </button>
            }
          </div>
        } @else if (desk().active) {
          <p class="vx-text-muted-sm">{{ t('fullyBooked') }}</p>
        }
      </vx-card-content>
    </vx-card>
  `,
})
export class DeskDetails {
  readonly desk = input.required<DeskAvailabilityDto>();
  readonly description = input<string | null | undefined>();
  /** The slot selected on the page; its "Book" button is the primary one. */
  readonly slot = input<DeskBookingSlot>('FULL_DAY');
  readonly saving = input(false);

  readonly book = output<DeskBookingSlot>();
  readonly cancelBooking = output<string>();

  protected readonly bookings = computed(() => sortedBookings(this.desk()));
  protected readonly free = computed(() => freeSlots(this.desk()));

  protected slotLabel(slot: DeskBookingSlot): string {
    return DeskBookingSlotMapping[slot];
  }

  protected name(person: BookingPersonDto): string {
    return [person.firstName, person.lastName].filter(Boolean).join(' ');
  }
}
