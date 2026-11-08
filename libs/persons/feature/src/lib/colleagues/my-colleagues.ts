import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { ApiErrorBox } from '@vuestra/components/notification';
import { Select } from '@vuestra/components/select';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { Tag } from '@vuestra/components/tag';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import {
  TranslocoDirective,
  TranslocoPipe,
  TranslocoService,
} from '@vuestra/core/i18n';
import { TranslocoLocaleService } from '@vuestra/core/l10n';
import {
  DeskBookingDto,
  DeskBookingSlotMapping,
  FavouriteColleagueDto,
} from '@vuestra/persons/api';
import {
  COLLEAGUES_KEYS,
  ColleaguesApiService,
  EMPLOYEES_KEYS,
  EmployeesApiService,
  OrganizationsRepository,
} from '@vuestra/persons/data-access';
import { parseISO } from 'date-fns';
import { lastValueFrom } from 'rxjs';
import {
  bookingErrorMessage,
  personName,
} from '../desk-booking/desk-booking-model';
import { DESK_BOOKING_PARAMS } from '../desk-booking/desk-booking-store';

const I18N = 'persons.colleagues';
/** Employees offered per organization when adding a colleague. */
const MAX_EMPLOYEES = 500;

interface Option {
  value: string;
  label: string;
}

/**
 * The favourite colleagues of the current person with their next desk
 * booking: add employees of one's organizations, remove them, and open the
 * plan on the day of a colleague's booking.
 */
@Component({
  selector: 'my-colleagues',
  imports: [
    RouterLink,
    TranslocoDirective,
    TranslocoPipe,
    ApiErrorBox,
    Button,
    CardImports,
    FeatureShellActions,
    FormFieldImports,
    Icon,
    LoadingButtonDirective,
    Select,
    SkeletonComponent,
    Tag,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons.colleagues'">
      <ng-container *vxShellActions>
        <a routerLink="../office" vx-button>
          <vx-icon>groups</vx-icon> {{ t('office') }}
        </a>
        <a routerLink="../desk-booking" variant="outline" vx-button>
          <vx-icon>event_seat</vx-icon> {{ t('bookDesk') }}
        </a>
      </ng-container>

      <div class="flex flex-col gap-4">
        <vx-card class="py-0">
          <vx-card-content class="flex flex-wrap items-end gap-3 p-4">
            @if (organizationOptions().length > 1) {
              <vx-form-field class="w-64">
                <label for="colleagues-organization" vxLabel>
                  {{ t('organization') }}
                </label>
                <vx-select
                  bindLabel="label"
                  bindValue="value"
                  id="colleagues-organization"
                  [clearable]="false"
                  [items]="organizationOptions()"
                  [value]="organizationId()"
                  (valueChange)="onOrganization($event)"
                />
              </vx-form-field>
            }
            <vx-form-field class="w-72">
              <label for="colleagues-person" vxLabel>
                {{ t('colleague') }}
              </label>
              <vx-select
                bindLabel="label"
                bindValue="value"
                id="colleagues-person"
                [items]="candidateOptions()"
                [loading]="employeesQuery.isFetching()"
                [placeholder]="t('colleaguePlaceholder')"
                [value]="candidate()"
                (valueChange)="candidate.set($event)"
              />
            </vx-form-field>
            <button
              data-test="add-colleague"
              type="button"
              vx-button
              [disabled]="!candidate() || addMutation.isPending()"
              [loading]="addMutation.isPending()"
              (click)="add()"
            >
              <vx-icon>person_add</vx-icon> {{ t('add') }}
            </button>
          </vx-card-content>
        </vx-card>

        @if (favouritesQuery.isPending()) {
          <vx-skeleton height="96px" />
        } @else if (favouritesQuery.isError()) {
          <vx-api-error-box [query]="favouritesQuery" />
        } @else if (!favourites().length) {
          <p class="text-muted-foreground text-sm" data-test="no-colleagues">
            {{ t('empty') }}
          </p>
        } @else {
          <ul class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            @for (colleague of favourites(); track colleague.personId) {
              <li data-test="colleague">
                <vx-card class="h-full">
                  <vx-card-header class="items-start">
                    <vx-card-title>{{ name(colleague) }}</vx-card-title>
                    <vx-card-subtitle class="mt-1 flex flex-wrap gap-1">
                      @for (
                        organization of colleague.organizations;
                        track organization.id
                      ) {
                        <vx-tag>{{ organization.name }}</vx-tag>
                      }
                    </vx-card-subtitle>
                    <button
                      type="button"
                      variant="none"
                      vx-button
                      [attr.aria-label]="t('remove', { name: name(colleague) })"
                      [disabled]="removeMutation.isPending()"
                      (click)="removeMutation.mutate(colleague.personId)"
                    >
                      <vx-icon>person_remove</vx-icon>
                    </button>
                  </vx-card-header>
                  <vx-card-content class="flex flex-col gap-2 text-sm">
                    @if (colleague.nextBooking; as booking) {
                      <span data-test="next-booking">
                        {{
                          t('nextBooking', {
                            date: date(booking),
                            slot: slotLabel(booking) | transloco,
                            desk: booking.deskNumber,
                            floorPlan: booking.floorPlanName,
                          })
                        }}
                      </span>
                      <a
                        class="text-primary self-start underline-offset-4 hover:underline"
                        routerLink="../desk-booking"
                        [queryParams]="planParams(booking)"
                      >
                        {{ t('showOnPlan') }}
                      </a>
                    } @else {
                      <span class="text-muted-foreground">
                        {{ t('noBooking') }}
                      </span>
                    }
                  </vx-card-content>
                </vx-card>
              </li>
            }
          </ul>
        }
      </div>
    </ng-container>
  `,
})
export class MyColleagues {
  private readonly colleaguesService = inject(ColleaguesApiService);
  private readonly employeesService = inject(EmployeesApiService);
  private readonly organizationsRepository = inject(OrganizationsRepository);
  private readonly queryClient = inject(QueryClient);
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly localeService = inject(TranslocoLocaleService);

  readonly favouritesQuery = injectQuery(() => ({
    queryKey: COLLEAGUES_KEYS.favourites(),
    queryFn: () => lastValueFrom(this.colleaguesService.list()),
  }));
  protected readonly favourites = computed(
    () => this.favouritesQuery.data() ?? []
  );

  private readonly organizationsQuery = injectQuery(() =>
    this.organizationsRepository.organizations('ACTIVE')
  );
  protected readonly organizationOptions = computed<Option[]>(() =>
    (this.organizationsQuery.data() ?? []).map(organization => ({
      value: organization.id,
      label: organization.name,
    }))
  );
  private readonly selectedOrganization = signal<string | null>(null);
  protected readonly organizationId = computed(
    () =>
      this.selectedOrganization() ?? this.organizationOptions()[0]?.value ?? ''
  );

  readonly employeesQuery = injectQuery(() => {
    const organizationId = this.organizationId();
    const params = { $top: MAX_EMPLOYEES };
    return {
      queryKey: EMPLOYEES_KEYS.list(organizationId, params),
      queryFn: () =>
        lastValueFrom(this.employeesService.list(organizationId, params)),
      enabled: !!organizationId,
    };
  });
  /** Employees of the organization who are no favourites yet. */
  protected readonly candidateOptions = computed<Option[]>(() => {
    const favourites = new Set(this.favourites().map(f => f.personId));
    return (this.employeesQuery.data()?.data ?? [])
      .filter(employee => !favourites.has(employee.personId))
      .map(employee => ({
        value: employee.personId,
        label: personName(employee),
      }));
  });
  protected readonly candidate = signal<string | null>(null);

  readonly addMutation = injectMutation(() => ({
    mutationFn: (personId: string) =>
      lastValueFrom(this.colleaguesService.add(personId)),
    onSuccess: (colleague: FavouriteColleagueDto) => {
      this.candidate.set(null);
      this.toastService.success({
        message: `${I18N}.added`,
        params: { name: personName(colleague) },
      });
      this.queryClient.invalidateQueries({ queryKey: COLLEAGUES_KEYS.all() });
    },
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.add`,
        message: bookingErrorMessage(error, key =>
          this.transloco.translate(key)
        ),
      }),
  }));

  readonly removeMutation = injectMutation(() => ({
    mutationFn: (personId: string) =>
      lastValueFrom(this.colleaguesService.remove(personId), {
        defaultValue: undefined,
      }),
    onSuccess: () =>
      this.queryClient.invalidateQueries({ queryKey: COLLEAGUES_KEYS.all() }),
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.remove`,
        message: error.message,
      }),
  }));

  protected readonly name = personName;

  protected onOrganization(organizationId: string | null) {
    this.selectedOrganization.set(organizationId);
    this.candidate.set(null);
  }

  protected add() {
    const personId = this.candidate();
    if (personId) {
      this.addMutation.mutate(personId);
    }
  }

  /** E.g. "Mon, Nov 9". */
  protected date(booking: DeskBookingDto): string {
    return this.localeService.localizeDate(parseISO(booking.date), undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  }

  protected slotLabel(booking: DeskBookingDto): string {
    return DeskBookingSlotMapping[booking.slot];
  }

  protected planParams(booking: DeskBookingDto) {
    return {
      [DESK_BOOKING_PARAMS.organization]: booking.organizationId,
      [DESK_BOOKING_PARAMS.floorPlan]: booking.floorPlanId,
      [DESK_BOOKING_PARAMS.date]: booking.date,
      [DESK_BOOKING_PARAMS.slot]: booking.slot,
    };
  }
}
