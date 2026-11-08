import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { DatePicker } from '@vuestra/components/date-picker';
import { EmptyState } from '@vuestra/components/empty-state';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Input } from '@vuestra/components/input';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox, NotificationBox } from '@vuestra/components/notification';
import { Select } from '@vuestra/components/select';
import { SelectButtonImports } from '@vuestra/components/select-button';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import {
  TranslocoDirective,
  TranslocoPipe,
  TranslocoService,
} from '@vuestra/core/i18n';
import {
  DeskBookingSlot,
  DeskBookingSlotMapping,
  DeskType,
  DeskTypeIcons,
  DeskTypeMapping,
  FreeDeskDto,
  minutesOf,
  ROOM_BOOKING_STEP_MINUTES,
  timeOf,
  timeOptions,
} from '@vuestra/persons/api';
import { PropertyFilter, PropertyList } from '@vuestra/properties/ui';
import { parseISO } from 'date-fns';
import {
  DESK_BOOKING_SLOTS,
  isoDate,
  personName,
} from '../desk-booking/desk-booking-model';
import { bookingParams } from './find-desk-model';
import { FindDeskStore, START_TIMES } from './find-desk-store';

/**
 * "Find a desk": the desks of all floor plans of an organization that are
 * free on a date and slot and match the property filters, per floor plan and
 * floor. A result opens the booking page with the desk selected. Admins and
 * owners search for an employee.
 */
@Component({
  selector: 'find-desk',
  imports: [
    ApiErrorBox,
    Button,
    CardImports,
    DatePicker,
    EmptyState,
    FeatureShellActions,
    FormFieldImports,
    Icon,
    Input,
    NotificationBox,
    PropertyFilter,
    PropertyList,
    RouterLink,
    Select,
    SelectButtonImports,
    SkeletonComponent,
    TranslocoDirective,
    TranslocoPipe,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons.findDesk'">
      <ng-container *vxShellActions>
        <a
          variant="outline"
          vx-button
          [queryParams]="backParams()"
          [routerLink]="['..', 'desk-booking']"
        >
          <vx-icon>event_seat</vx-icon> {{ t('openBooking') }}
        </a>
      </ng-container>

      @if (store.organizationQuery.isError()) {
        <vx-api-error-box [query]="store.organizationQuery" />
      } @else {
        <div class="grid grid-cols-1 gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
          <vx-card class="gap-4 self-start py-4">
            <vx-card-content class="flex flex-col gap-3 px-4">
              @if (store.types().length > 1) {
                <vx-form-field>
                  <span id="find-desk-type-label" vxLabel>
                    {{ t('type') }}
                  </span>
                  <vx-select-button
                    aria-labelledby="find-desk-type-label"
                    class="flex-wrap"
                    id="find-desk-type"
                    [value]="store.type()"
                    (valueChange)="onType($any($event))"
                  >
                    @for (type of store.types(); track type) {
                      <vx-select-button-option
                        [icon]="typeIcons[type]"
                        [value]="type"
                      >
                        {{ typeLabels[type] | transloco }}
                      </vx-select-button-option>
                    }
                  </vx-select-button>
                </vx-form-field>
              }
              <vx-form-field>
                <label for="find-desk-date" vxLabel>{{ t('date') }}</label>
                <vx-date-picker
                  id="find-desk-date"
                  [max]="lastDate()"
                  [min]="firstDate()"
                  [value]="date()"
                  (valueChange)="onDate($event)"
                />
              </vx-form-field>
              @if (store.isRoom()) {
                <div class="grid grid-cols-2 gap-3">
                  <vx-form-field>
                    <label for="find-room-start" vxLabel>{{
                      t('start')
                    }}</label>
                    <vx-select
                      id="find-room-start"
                      [clearable]="false"
                      [items]="startTimes"
                      [value]="store.startTime()"
                      (valueChange)="onStart($any($event))"
                    />
                  </vx-form-field>
                  <vx-form-field>
                    <label for="find-room-end" vxLabel>{{ t('end') }}</label>
                    <vx-select
                      id="find-room-end"
                      [clearable]="false"
                      [items]="endTimes()"
                      [value]="store.endTime()"
                      (valueChange)="onEnd($any($event))"
                    />
                  </vx-form-field>
                </div>
                <vx-form-field>
                  <label for="find-room-capacity" vxLabel>
                    {{ t('minCapacity') }}
                  </label>
                  <input
                    id="find-room-capacity"
                    min="1"
                    step="1"
                    type="number"
                    vxInput
                    [placeholder]="t('anyCapacity')"
                    [value]="store.minCapacity() ?? ''"
                    (change)="onCapacity($event)"
                  />
                </vx-form-field>
              } @else {
                <vx-form-field>
                  <label for="find-desk-slot" vxLabel>{{ t('slot') }}</label>
                  <vx-select
                    bindLabel="label"
                    bindValue="value"
                    id="find-desk-slot"
                    [clearable]="false"
                    [items]="slotOptions()"
                    [searchable]="false"
                    [value]="store.slot()"
                    (valueChange)="onSlot($any($event))"
                  />
                </vx-form-field>
              }
              @if (store.isAdmin()) {
                <vx-form-field>
                  <label for="find-desk-person" vxLabel>
                    {{ t('searchFor') }}
                  </label>
                  <vx-select
                    bindLabel="label"
                    bindValue="value"
                    id="find-desk-person"
                    [items]="personOptions()"
                    [placeholder]="t('searchForMe')"
                    [value]="store.searchFor()?.personId ?? null"
                    (valueChange)="store.selectPerson($any($event))"
                  />
                </vx-form-field>
              }
              <property-filter
                class="border-t pt-3"
                idPrefix="find-desk-filter"
                [definitions]="store.definitions()"
                [filters]="store.filters()"
                (filtersChange)="store.setFilters($event)"
              />
            </vx-card-content>
          </vx-card>

          <section
            class="flex flex-col gap-4"
            [attr.aria-label]="t(key('results'))"
          >
            @if (searchFor(); as name) {
              <p class="text-muted-foreground text-sm">
                {{ t('searchForHint', { name }) }}
              </p>
            }
            @if (store.error(); as error) {
              <vx-notification-box type="error">{{
                error
              }}</vx-notification-box>
            } @else if (store.freeDesksQuery.isPending()) {
              <vx-skeleton height="160px" width="100%" />
            } @else if (!store.resultCount()) {
              <vx-empty-state
                icon="event_busy"
                [text]="t(key('emptyText'))"
                [title]="t(key('emptyTitle'))"
              />
            } @else {
              <p class="text-muted-foreground text-sm">
                {{ t(key('count'), { count: store.resultCount() }) }}
              </p>
              @for (plan of store.results(); track plan.id) {
                <vx-card class="gap-3 py-4" data-test="free-desk-plan">
                  <vx-card-header class="gap-1 px-4">
                    <vx-card-title>{{ plan.name }}</vx-card-title>
                    <vx-card-subtitle>{{ plan.building }}</vx-card-subtitle>
                  </vx-card-header>
                  <vx-card-content class="flex flex-col gap-3 px-4">
                    @for (floor of plan.floors; track floor.id) {
                      <div class="flex flex-col gap-1">
                        @if (floor.name) {
                          <h3 class="text-muted-foreground text-sm font-medium">
                            {{ floor.name }}
                          </h3>
                        }
                        <ul class="flex flex-col gap-1">
                          @for (desk of floor.desks; track desk.deskId) {
                            <li
                              class="flex items-start justify-between gap-3 rounded-md border px-3 py-2"
                              data-test="free-desk"
                            >
                              <div class="flex min-w-0 flex-col gap-1">
                                <span class="font-medium">
                                  {{ t(key('desk'), { number: desk.number }) }}
                                </span>
                                @if (desk.capacity) {
                                  <span class="text-muted-foreground text-sm">
                                    {{
                                      t('seats', { capacity: desk.capacity })
                                    }}
                                  </span>
                                }
                                @if (desk.description) {
                                  <span class="text-muted-foreground text-sm">
                                    {{ desk.description }}
                                  </span>
                                }
                                <property-list
                                  class="gap-1"
                                  hideEmpty
                                  [definitions]="store.definitions()"
                                  [values]="desk.properties"
                                />
                              </div>
                              <a
                                size="sm"
                                vx-button
                                [queryParams]="deskParams(desk)"
                                [routerLink]="['..', 'desk-booking']"
                              >
                                {{ t('open') }}
                              </a>
                            </li>
                          }
                        </ul>
                      </div>
                    }
                  </vx-card-content>
                </vx-card>
              }
            }
          </section>
        </div>
      }
    </ng-container>
  `,
  providers: [FindDeskStore],
})
export class FindDesk {
  private readonly transloco = inject(TranslocoService);
  protected readonly store = inject(FindDeskStore);
  protected readonly typeIcons = DeskTypeIcons;
  protected readonly typeLabels = DeskTypeMapping;
  protected readonly startTimes = START_TIMES;
  /** The ends after the start. */
  protected readonly endTimes = computed(() =>
    timeOptions(
      timeOf(minutesOf(this.store.startTime()) + ROOM_BOOKING_STEP_MINUTES)
    )
  );

  protected readonly date = computed(() => parseISO(this.store.date()));
  protected readonly firstDate = computed(() =>
    parseISO(this.store.firstDate())
  );
  protected readonly lastDate = computed(() => parseISO(this.store.lastDate()));

  protected readonly slotOptions = computed(() =>
    DESK_BOOKING_SLOTS.map(slot => ({
      value: slot,
      label: this.transloco.translate(DeskBookingSlotMapping[slot]),
    }))
  );
  protected readonly personOptions = computed(() =>
    this.store.employees().map(employee => ({
      value: employee.personId,
      label: personName(employee),
    }))
  );
  /** Name of the employee an admin searches for. */
  protected readonly searchFor = computed(() => {
    const employee = this.store.searchFor();
    return employee ? personName(employee) : null;
  });

  /** The booking page on the date and slot, for the same person. */
  protected readonly backParams = computed(() => ({
    organization: this.store.organizationId(),
    date: this.store.date(),
    slot: this.store.slot(),
    ...(this.store.type() !== 'DESK' ? { type: this.store.type() } : {}),
    ...(this.store.searchFor()
      ? { person: this.store.searchFor()?.personId }
      : {}),
  }));

  protected deskParams(desk: FreeDeskDto): Record<string, string> {
    return bookingParams(
      this.store.organizationId(),
      desk,
      this.store.date(),
      this.store.slot(),
      this.store.searchFor()?.personId ?? null
    );
  }

  /** The key of the wording for the searched type. */
  protected key(key: string): string {
    return this.store.type() === 'DESK'
      ? key
      : `types.${this.store.type()}.${key}`;
  }

  protected onType(type: DeskType | null) {
    if (type) this.store.selectType(type);
  }

  /** A new start keeps the duration of the meeting, up to the last end. */
  protected onStart(startTime: string | null) {
    if (!startTime) return;
    const duration =
      minutesOf(this.store.endTime()) - minutesOf(this.store.startTime());
    const lastEnd =
      minutesOf(START_TIMES[START_TIMES.length - 1]) +
      ROOM_BOOKING_STEP_MINUTES;
    this.store.selectTimes(
      startTime,
      timeOf(Math.min(minutesOf(startTime) + duration, lastEnd))
    );
  }

  protected onEnd(endTime: string | null) {
    if (endTime) this.store.selectTimes(this.store.startTime(), endTime);
  }

  protected onCapacity(event: Event) {
    const value = (event.target as HTMLInputElement).valueAsNumber;
    this.store.selectMinCapacity(Number.isNaN(value) ? null : value);
  }

  protected onDate(date: Date | null) {
    if (date) this.store.selectDate(isoDate(date));
  }

  protected onSlot(slot: DeskBookingSlot | null) {
    if (slot) this.store.selectSlot(slot);
  }
}
