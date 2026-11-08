import { Component, computed, input, model, signal } from '@angular/core';
import { CardImports } from '@vuestra/components/card';
import { Switch } from '@vuestra/components/switch';
import { TranslocoDirective, TranslocoPipe } from '@vuestra/core/i18n';
import {
  DeskAvailabilityBookingDto,
  DeskBookingSlot,
  DeskBookingSlotMapping,
  DeskType,
} from '@vuestra/persons/api';
import { Icon } from '@vuestra/components/icon';
import { PropertyDefinition } from '@vuestra/properties/api';
import { PropertyList } from '@vuestra/properties/ui';
import {
  DeskListFloor,
  isFavouriteBooking,
  personName,
  typeKey,
} from './desk-booking-model';
import { DeskStateIcon } from './desk-state-icon';

/**
 * All desks of the floor plan per floor with their state, properties and who
 * booked them on the booking date; projected content, e.g. filters, goes next
 * to "Only available desks". Selecting a desk selects it on the plan as well, and
 * the other way round.
 */
@Component({
  selector: 'desk-booking-list',
  imports: [
    CardImports,
    DeskStateIcon,
    Icon,
    PropertyList,
    Switch,
    TranslocoDirective,
    TranslocoPipe,
  ],
  template: `
    <vx-card
      *transloco="let t; prefix: 'persons.deskBooking'"
      class="gap-3 py-4"
      role="region"
      [attr.aria-label]="t(key('deskList.title'))"
    >
      <vx-card-header class="gap-1 px-4">
        <vx-card-title>{{ t(key('deskList.title')) }}</vx-card-title>
        <vx-card-subtitle>
          {{
            t('deskList.summary', {
              available: availableCount(),
              total: totalCount(),
            })
          }}
        </vx-card-subtitle>
      </vx-card-header>
      <vx-card-content class="flex flex-col gap-3 px-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <label
            class="flex items-center gap-2 text-sm"
            for="desk-list-only-available"
          >
            <vx-switch
              id="desk-list-only-available"
              [(checked)]="onlyAvailable"
            />
            {{ t(key('deskList.onlyAvailable')) }}
          </label>
          <ng-content />
        </div>

        <div class="flex max-h-[28rem] flex-col gap-3 overflow-y-auto">
          @for (floor of shownFloors(); track floor.id) {
            <section class="flex flex-col gap-1" [attr.aria-label]="floor.name">
              @if (floors().length > 1) {
                <h3 class="text-muted-foreground text-sm font-medium">
                  {{ floor.name }}
                </h3>
              }
              <ul class="flex flex-col gap-1">
                @for (entry of floor.desks; track entry.desk.deskId) {
                  <li>
                    <button
                      class="not-aria-pressed:hover:bg-muted aria-pressed:bg-secondary aria-pressed:ring-primary/35 flex w-full cursor-pointer gap-2 rounded-md px-2 py-1.5 text-start disabled:cursor-default disabled:opacity-60 aria-pressed:ring-1"
                      type="button"
                      [attr.aria-pressed]="
                        entry.desk.markerId === selectedMarker()
                      "
                      [disabled]="entry.state === 'inactive'"
                      (click)="selectedMarker.set(entry.desk.markerId)"
                    >
                      <desk-state-icon class="mt-1" [state]="entry.state" />
                      <span class="flex min-w-0 grow flex-col">
                        <span class="flex items-baseline justify-between gap-2">
                          <span class="font-medium">{{
                            entry.desk.number
                          }}</span>
                          <span class="text-muted-foreground shrink-0 text-sm">
                            {{
                              bookingFor() && entry.state === 'mine'
                                ? t('states.bookedFor', { name: bookingFor() })
                                : bookingFor() && entry.state === 'restricted'
                                  ? t('states.restrictedFor', {
                                      name: bookingFor(),
                                    })
                                  : t('states.' + entry.state)
                            }}
                          </span>
                        </span>
                        @if (entry.description) {
                          <span class="text-muted-foreground truncate text-sm">
                            {{ entry.description }}
                          </span>
                        }
                        <property-list
                          class="my-0.5 gap-0.5 text-xs"
                          hideEmpty
                          [definitions]="definitions()"
                          [values]="entry.desk.properties"
                        />
                        @for (booking of entry.bookings; track booking.id) {
                          <span class="flex items-center gap-1 text-sm">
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
                            {{ slotLabel(booking.slot) | transloco }} ·
                            {{
                              booking.mine
                                ? (bookingFor() ?? t('bookedByMe'))
                                : booking.person
                                  ? name(booking.person)
                                  : t('bookedHidden')
                            }}
                          </span>
                        }
                      </span>
                    </button>
                  </li>
                }
              </ul>
            </section>
          } @empty {
            <p class="text-muted-foreground text-sm">
              {{
                onlyAvailable()
                  ? t(key('deskList.noneAvailable'))
                  : t(key('deskList.empty'))
              }}
            </p>
          }
        </div>
      </vx-card-content>
    </vx-card>
  `,
})
export class DeskList {
  readonly floors = input.required<DeskListFloor[]>();
  /** The type of the desks, for their wording. */
  readonly type = input<DeskType>('DESK');
  /** Name of the employee an admin books for, whose bookings are "mine". */
  readonly bookingFor = input<string | null>(null);
  /** The desk properties of the organization. */
  readonly definitions = input<readonly PropertyDefinition[]>([]);
  /** Person ids of the favourite colleagues of the current person. */
  readonly favourites = input<ReadonlySet<string>>(new Set());
  /** Id of the marker of the selected desk; shared with the plan. */
  readonly selectedMarker = model<string | null>(null);

  /** Whether only desks that can still be booked for the slot are shown. */
  protected readonly onlyAvailable = signal(false);

  protected readonly shownFloors = computed(() =>
    this.onlyAvailable()
      ? this.floors()
          .map(floor => ({
            ...floor,
            desks: floor.desks.filter(entry => entry.available),
          }))
          .filter(floor => floor.desks.length)
      : this.floors()
  );
  protected readonly totalCount = computed(() =>
    this.floors().reduce((count, floor) => count + floor.desks.length, 0)
  );
  protected readonly availableCount = computed(() =>
    this.floors().reduce(
      (count, floor) =>
        count + floor.desks.filter(entry => entry.available).length,
      0
    )
  );

  protected readonly name = personName;

  /** The key of the wording for the type. */
  protected key(key: string): string {
    return typeKey(this.type(), key);
  }

  protected isFavourite(booking: DeskAvailabilityBookingDto): boolean {
    return isFavouriteBooking(booking, this.favourites());
  }

  protected slotLabel(slot: DeskBookingSlot): string {
    return DeskBookingSlotMapping[slot];
  }
}
