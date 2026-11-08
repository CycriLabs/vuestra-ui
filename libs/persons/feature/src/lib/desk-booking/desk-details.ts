import { Component, computed, inject, input, output } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Icon } from '@vuestra/components/icon';
import { Tag } from '@vuestra/components/tag';
import { Tooltip } from '@vuestra/components/tooltip';
import { PropertyDefinition } from '@vuestra/properties/api';
import { PropertyList } from '@vuestra/properties/ui';
import { TranslocoDirective, TranslocoPipe } from '@vuestra/core/i18n';
import { TranslocoLocaleService } from '@vuestra/core/l10n';
import {
  DeskAvailabilityBookingDto,
  DeskAvailabilityDto,
  DeskBookingSlot,
  DeskBookingSlotMapping,
  DeskType,
} from '@vuestra/persons/api';
import { parseISO } from 'date-fns';
import {
  canCancel,
  freeSlots,
  isFavouriteBooking,
  lastCancellationDate,
  personName,
  sortedBookings,
  today,
  typeKey,
} from './desk-booking-model';

/**
 * The selected desk on the booking date: its bookings per slot with the
 * persons who booked them, its properties, "Book" for each free slot,
 * "Repeat" to book it as a series and "Cancel" for own bookings. Desks restricted to teams the person is no
 * member of cannot be booked.
 */
@Component({
  selector: 'desk-booking-details',
  imports: [
    Button,
    CardImports,
    Icon,
    PropertyList,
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
      [attr.aria-label]="t(key('deskTitle'), { number: desk().number })"
    >
      <vx-card-header class="gap-1 px-4">
        <vx-card-title class="flex items-center gap-2">
          <vx-icon>chair</vx-icon>
          {{ t(key('deskTitle'), { number: desk().number }) }}
        </vx-card-title>
        @if (description()) {
          <vx-card-subtitle>{{ description() }}</vx-card-subtitle>
        }
      </vx-card-header>
      <vx-card-content class="flex flex-col gap-3 px-4">
        @if (!desk().active) {
          <vx-tag variant="warning">{{ t('inactive') }}</vx-tag>
          <p class="text-muted-foreground text-sm">
            {{ t(key('inactiveText')) }}
          </p>
        } @else if (desk().restricted) {
          <p class="text-muted-foreground text-sm" data-test="desk-restricted">
            {{
              bookingFor()
                ? t(key('restrictedForText'), { name: bookingFor() })
                : t(key('restrictedText'))
            }}
          </p>
        }

        <property-list
          class="gap-2"
          hideEmpty
          [definitions]="definitions()"
          [values]="desk().properties"
        />

        @if (bookings().length) {
          <ul class="flex flex-col gap-2" [attr.aria-label]="t('bookings')">
            @for (booking of bookings(); track booking.id) {
              <li class="flex items-center gap-2">
                <vx-tag [variant]="booking.mine ? 'primary' : 'default'">
                  {{ slotLabel(booking.slot) | transloco }}
                </vx-tag>
                <span class="flex grow items-center gap-1 text-sm">
                  @if (isFavourite(booking)) {
                    <vx-icon
                      class="text-amber-500"
                      data-test="favourite"
                      size="s"
                      [label]="t('favourite')"
                    >
                      star
                    </vx-icon>
                  }
                  {{
                    booking.mine
                      ? (bookingFor() ?? t('bookedByMe'))
                      : booking.person
                        ? name(booking.person)
                        : t('bookedHidden')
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
          <p class="text-muted-foreground text-sm">
            {{ t(key('noBookings')) }}
          </p>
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
            @if (canRepeat()) {
              <button
                data-test="book-series"
                size="sm"
                variant="outline"
                vx-button
                [disabled]="saving()"
                (click)="repeat.emit(slot())"
              >
                <vx-icon>event_repeat</vx-icon> {{ t('repeat') }}
              </button>
            }
          </div>
        } @else if (desk().active && !desk().restricted) {
          <p class="text-muted-foreground text-sm">
            {{ t(key('fullyBooked')) }}
          </p>
        }
      </vx-card-content>
    </vx-card>
  `,
})
export class DeskDetails {
  private readonly localeService = inject(TranslocoLocaleService);
  readonly desk = input.required<DeskAvailabilityDto>();
  /** The type of the desk, for its wording. */
  readonly type = input<DeskType>('DESK');
  readonly description = input<string | null | undefined>();
  /** The desk properties of the organization. */
  readonly definitions = input<readonly PropertyDefinition[]>([]);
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
  /** Whether the organization allows booking the desk as a series. */
  readonly recurringEnabled = input(false);
  /** Person ids of the favourite colleagues of the current person. */
  readonly favourites = input<ReadonlySet<string>>(new Set());

  /** The key of the wording for the type. */
  protected key(key: string): string {
    return typeKey(this.type(), key);
  }

  readonly book = output<DeskBookingSlot>();
  readonly cancelBooking = output<DeskAvailabilityBookingDto>();
  /** Book the desk as a series, starting with the slot of the page. */
  readonly repeat = output<DeskBookingSlot>();

  protected readonly bookings = computed(() => sortedBookings(this.desk()));
  protected readonly free = computed(() => freeSlots(this.desk()));
  /** Offered next to the free slots; the series dialog checks every date. */
  protected readonly canRepeat = computed(
    () =>
      this.recurringEnabled() && this.desk().active && !this.desk().restricted
  );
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

  protected isFavourite(booking: DeskAvailabilityBookingDto): boolean {
    return isFavouriteBooking(booking, this.favourites());
  }
}
