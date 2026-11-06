import { Component, computed, inject, input, output } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Icon } from '@vuestra/components/icon';
import { Tag } from '@vuestra/components/tag';
import { Tooltip } from '@vuestra/components/tooltip';
import { TranslocoDirective, TranslocoPipe } from '@vuestra/core/i18n';
import { TranslocoLocaleService } from '@vuestra/core/l10n';
import {
  DeskAvailabilityBookingDto,
  DeskAvailabilityDto,
  DeskBookingSlot,
  DeskBookingSlotMapping,
} from '@vuestra/persons/api';
import { parseISO } from 'date-fns';
import {
  canCancel,
  freeSlots,
  lastCancellationDate,
  personName,
  sortedBookings,
  today,
} from './desk-booking-model';

/**
 * The selected desk on the booking date: its bookings per slot with the
 * persons who booked them, "Book" for each free slot and "Cancel" for own
 * bookings.
 */
@Component({
  selector: 'desk-booking-details',
  imports: [
    Button,
    CardImports,
    Icon,
    Tag,
    Tooltip,
    TranslocoDirective,
    TranslocoPipe,
  ],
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
          <p class="text-muted-foreground text-sm">{{ t('inactiveText') }}</p>
        }

        @if (bookings().length) {
          <ul class="flex flex-col gap-2" [attr.aria-label]="t('bookings')">
            @for (booking of bookings(); track booking.id) {
              <li class="flex items-center gap-2">
                <vx-tag [variant]="booking.mine ? 'primary' : 'default'">
                  {{ slotLabel(booking.slot) | transloco }}
                </vx-tag>
                <span class="grow text-sm">
                  {{
                    booking.mine
                      ? (bookingFor() ?? t('bookedByMe'))
                      : name(booking.person)
                  }}
                </span>
                @if (booking.mine || canCancelAll()) {
                  <span
                    [vxTooltip]="
                      cutoffPassed(booking)
                        ? t('cancelUntil', { date: lastCancellation() })
                        : null
                    "
                  >
                    <button
                      size="sm"
                      variant="outline"
                      vx-button
                      [disabled]="saving() || cutoffPassed(booking)"
                      (click)="cancelBooking.emit(booking)"
                    >
                      {{ t('cancel') }}
                    </button>
                  </span>
                }
              </li>
            }
          </ul>
        } @else if (desk().active) {
          <p class="text-muted-foreground text-sm">{{ t('noBookings') }}</p>
        }

        @if (free().length) {
          <div class="flex flex-wrap gap-2">
            @for (free of free(); track free) {
              <button
                size="sm"
                vx-button
                [disabled]="saving() || blockedSlots().includes(free)"
                [variant]="free === slot() ? 'default' : 'outline'"
                (click)="book.emit(free)"
              >
                <vx-icon>event_available</vx-icon>
                {{ t('book', { slot: (slotLabel(free) | transloco) }) }}
              </button>
            }
          </div>
        } @else if (desk().active) {
          <p class="text-muted-foreground text-sm">{{ t('fullyBooked') }}</p>
        }
      </vx-card-content>
    </vx-card>
  `,
})
export class DeskDetails {
  private readonly localeService = inject(TranslocoLocaleService);
  readonly desk = input.required<DeskAvailabilityDto>();
  readonly description = input<string | null | undefined>();
  /** The slot selected on the page; its "Book" button is the primary one. */
  readonly slot = input<DeskBookingSlot>('FULL_DAY');
  readonly saving = input(false);
  /** Free slots that the policies do not allow to book. */
  readonly blockedSlots = input<DeskBookingSlot[]>([]);
  /** The ISO date the bookings are shown for. */
  readonly date = input<string>(today());
  /** Days before the date until which own bookings can be cancelled. */
  readonly cancellationCutoffDays = input(0);
  /**
   * Name of the employee an admin books for, whose bookings are "mine";
   * the cutoff does not apply to them.
   */
  readonly bookingFor = input<string | null>(null);
  /** Admins and owners cancel the bookings of everyone. */
  readonly canCancelAll = input(false);

  readonly book = output<DeskBookingSlot>();
  readonly cancelBooking = output<DeskAvailabilityBookingDto>();

  protected readonly bookings = computed(() => sortedBookings(this.desk()));
  protected readonly free = computed(() => freeSlots(this.desk()));
  protected readonly cancellable = computed(() =>
    canCancel(this.date(), this.cancellationCutoffDays())
  );
  protected readonly lastCancellation = computed(() =>
    this.localeService.localizeDate(
      parseISO(
        lastCancellationDate(this.date(), this.cancellationCutoffDays())
      ),
      undefined,
      { dateStyle: 'medium' }
    )
  );

  /** Own bookings cannot be cancelled after the cutoff. */
  protected cutoffPassed(booking: DeskAvailabilityBookingDto): boolean {
    return booking.mine && !this.bookingFor() && !this.cancellable();
  }

  protected slotLabel(slot: DeskBookingSlot): string {
    return DeskBookingSlotMapping[slot];
  }

  protected readonly name = personName;
}
