import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { DatePicker } from '@vuestra/components/date-picker';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { Select } from '@vuestra/components/select';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { Tag } from '@vuestra/components/tag';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoPipe } from '@vuestra/core/i18n';
import {
  DeskBookingSlotMapping,
  DeskTypeIcons,
  DeskTypeMapping,
  OfficePresenceBookingDto,
  OfficePresenceFloorPlanDto,
} from '@vuestra/persons/api';
import {
  COLLEAGUES_KEYS,
  ColleaguesApiService,
  OrganizationsRepository,
} from '@vuestra/persons/data-access';
import { addDays, isValid, parseISO, startOfDay } from 'date-fns';
import { lastValueFrom } from 'rxjs';
import { isoDate, personName } from '../desk-booking/desk-booking-model';
import { DESK_BOOKING_PARAMS } from '../desk-booking/desk-booking-store';

export const OFFICE_PRESENCE_PARAMS = {
  organization: 'organization',
  date: 'date',
} as const;

interface Option {
  value: string;
  label: string;
}

/**
 * Who is in the office of an organization on a day: per floor plan how many
 * desks are booked in the morning and afternoon, and, where the organization
 * shows booker names, the people with their desk and slot, favourite
 * colleagues first. The organization and date are kept in the URL.
 */
@Component({
  selector: 'office-presence',
  imports: [
    RouterLink,
    TranslocoDirective,
    TranslocoPipe,
    ApiErrorBox,
    Button,
    CardImports,
    DatePicker,
    FeatureShellActions,
    FormFieldImports,
    Icon,
    Select,
    SkeletonComponent,
    Tag,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons.officePresence'">
      <ng-container *vxShellActions>
        <a
          routerLink="../desk-booking"
          vx-button
          [queryParams]="bookingParams()"
        >
          <vx-icon>event_seat</vx-icon> {{ t('bookDesk') }}
        </a>
        <a routerLink="../colleagues" variant="outline" vx-button>
          <vx-icon>star</vx-icon> {{ t('colleagues') }}
        </a>
      </ng-container>

      <div class="flex flex-col gap-4">
        <div class="flex flex-wrap items-end gap-3">
          @if (organizationOptions().length > 1) {
            <vx-form-field class="w-64">
              <label for="office-organization" vxLabel>
                {{ t('organization') }}
              </label>
              <vx-select
                bindLabel="label"
                bindValue="value"
                id="office-organization"
                [clearable]="false"
                [items]="organizationOptions()"
                [value]="organizationId()"
                (valueChange)="navigate({ organization: $event })"
              />
            </vx-form-field>
          }
          <vx-form-field class="w-56">
            <label for="office-date" vxLabel>{{ t('date') }}</label>
            <vx-date-picker
              id="office-date"
              [value]="date()"
              (valueChange)="onDate($event)"
            />
          </vx-form-field>
          <div class="flex gap-1 pb-0.5">
            <button
              variant="outline"
              vx-button
              [attr.aria-label]="t('previousDay')"
              (click)="shift(-1)"
            >
              <vx-icon>chevron_left</vx-icon>
            </button>
            <button
              variant="outline"
              vx-button
              [attr.aria-label]="t('nextDay')"
              (click)="shift(1)"
            >
              <vx-icon>chevron_right</vx-icon>
            </button>
          </div>
        </div>

        @if (presenceQuery.isPending()) {
          <vx-skeleton height="120px" />
        } @else if (presenceQuery.isError()) {
          <vx-api-error-box [query]="presenceQuery" />
        } @else if (presenceQuery.data(); as presence) {
          @if (!presence.namesVisible) {
            <p class="text-muted-foreground text-sm" data-test="names-hidden">
              {{ t('namesHidden') }}
            </p>
          }
          @if (!presence.floorPlans.length) {
            <p class="text-muted-foreground text-sm">{{ t('noFloorPlans') }}</p>
          }
          @for (plan of presence.floorPlans; track plan.floorPlanId) {
            <vx-card data-test="floor-plan">
              <vx-card-header class="flex-wrap">
                <vx-card-title>{{ plan.name }}</vx-card-title>
                @if (plan.building) {
                  <vx-card-subtitle>{{ plan.building }}</vx-card-subtitle>
                }
                @if (plan.closed) {
                  <vx-tag>{{ t('closed') }}</vx-tag>
                } @else {
                  <span class="text-sm tabular-nums" data-test="summary">
                    {{
                      t('summary', {
                        morning: plan.bookedMorning,
                        afternoon: plan.bookedAfternoon,
                        desks: plan.activeDesks,
                      })
                    }}
                  </span>
                }
              </vx-card-header>
              @if (plan.bookings.length) {
                <vx-card-content>
                  <ul class="flex flex-col gap-1 text-sm">
                    @for (booking of plan.bookings; track booking.bookingId) {
                      <li class="flex items-center gap-2" data-test="presence">
                        @if (booking.favourite) {
                          <vx-icon
                            class="text-amber-500"
                            data-test="favourite"
                            [label]="t('favourite')"
                          >
                            star
                          </vx-icon>
                        }
                        <span class="grow">
                          {{ booking.mine ? t('you') : name(booking) }}
                        </span>
                        <span
                          class="text-muted-foreground inline-flex items-center gap-1"
                        >
                          @if (
                            booking.deskType && booking.deskType !== 'DESK'
                          ) {
                            <vx-icon
                              data-test="desk-type"
                              size="s"
                              [label]="typeLabels[booking.deskType] | transloco"
                            >
                              {{ typeIcons[booking.deskType] }}
                            </vx-icon>
                          }
                          {{ deskLabel(plan, booking) }}
                        </span>
                        <vx-tag>{{ slotLabel(booking) | transloco }}</vx-tag>
                      </li>
                    }
                  </ul>
                </vx-card-content>
              }
            </vx-card>
          }
        }
      </div>
    </ng-container>
  `,
})
export class OfficePresence {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly colleaguesService = inject(ColleaguesApiService);
  private readonly organizationsRepository = inject(OrganizationsRepository);

  private readonly params = toSignal(this.route.queryParamMap);
  protected readonly typeIcons = DeskTypeIcons;
  protected readonly typeLabels = DeskTypeMapping;

  private readonly organizationsQuery = injectQuery(() =>
    this.organizationsRepository.organizations('ACTIVE')
  );
  protected readonly organizationOptions = computed<Option[]>(() =>
    (this.organizationsQuery.data() ?? []).map(organization => ({
      value: organization.id,
      label: organization.name,
    }))
  );
  /** The organization of the URL, or the first one. */
  protected readonly organizationId = computed(() => {
    const id = this.params()?.get(OFFICE_PRESENCE_PARAMS.organization);
    const options = this.organizationOptions();
    return (
      options.find(option => option.value === id)?.value ??
      options[0]?.value ??
      ''
    );
  });
  /** The date of the URL, or today. */
  protected readonly date = computed(() => {
    const value = this.params()?.get(OFFICE_PRESENCE_PARAMS.date);
    const date = value ? parseISO(value) : null;
    return date && isValid(date) ? date : startOfDay(new Date());
  });

  readonly presenceQuery = injectQuery(() => {
    const organizationId = this.organizationId();
    const date = isoDate(this.date());
    return {
      queryKey: COLLEAGUES_KEYS.officePresence(organizationId, date),
      queryFn: () =>
        lastValueFrom(
          this.colleaguesService.officePresence(organizationId, date)
        ),
      enabled: !!organizationId,
    };
  });

  protected readonly bookingParams = computed(() => ({
    [DESK_BOOKING_PARAMS.organization]: this.organizationId() || null,
    [DESK_BOOKING_PARAMS.date]: isoDate(this.date()),
  }));

  protected navigate(params: { organization?: string | null; date?: string }) {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: params,
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected onDate(date: Date | null) {
    if (date) {
      this.navigate({ date: isoDate(date) });
    }
  }

  protected shift(days: number) {
    this.navigate({ date: isoDate(addDays(this.date(), days)) });
  }

  protected name(booking: OfficePresenceBookingDto): string {
    return personName(booking.person);
  }

  /** E.g. "A-12 · 2nd floor"; the floor only on plans with several floors. */
  protected deskLabel(
    plan: OfficePresenceFloorPlanDto,
    booking: OfficePresenceBookingDto
  ): string {
    const floors = new Set(plan.bookings.map(entry => entry.floorId));
    return floors.size > 1 && booking.floorName
      ? `${booking.deskNumber} · ${booking.floorName}`
      : booking.deskNumber;
  }

  protected slotLabel(booking: OfficePresenceBookingDto): string {
    return DeskBookingSlotMapping[booking.slot];
  }
}
