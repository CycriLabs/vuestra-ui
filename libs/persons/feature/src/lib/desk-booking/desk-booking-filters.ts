import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { injectQuery } from '@vuestra/core/http';
import { FloorPlanAvailabilityDto } from '@vuestra/persons/api';
import { DeskPropertiesRepository } from '@vuestra/persons/data-access';
import {
  countPropertyFilters,
  fromPropertyFilterParams,
  matchesPropertyFilters,
  PROPERTY_FILTER_PARAM_PREFIX,
  PropertyFilters,
  toPropertyFilterParams,
} from '@vuestra/properties/api';
import { map } from 'rxjs';
import { DeskBookingStore } from './desk-booking-store';

/**
 * The properties of the booked desk type of the organization and the
 * filters by them, kept in the `prop.<key>` query parameters like those of
 * the free desk search. Desks that do not match are left out of the map and
 * the list.
 */
@Injectable()
export class DeskBookingFilters {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(DeskBookingStore);
  private readonly repository = inject(DeskPropertiesRepository);

  private readonly params = toSignal(
    this.route.queryParamMap.pipe(
      map(
        (params): Record<string, unknown> =>
          Object.fromEntries(params.keys.map(key => [key, params.get(key)]))
      )
    ),
    { initialValue: {} }
  );
  private readonly organizationId = computed(
    () => this.store.organization()?.id ?? ''
  );

  readonly definitionsQuery = injectQuery(() => ({
    ...this.repository.definitions(
      DeskPropertiesRepository.path(this.organizationId(), this.store.type())
    ),
    enabled: !!this.organizationId(),
  }));
  readonly definitions = computed(() => this.definitionsQuery.data() ?? []);

  readonly filters = computed(() => fromPropertyFilterParams(this.params()));
  /** How many filters apply to the desk properties. */
  readonly count = computed(() =>
    countPropertyFilters(this.definitions(), this.filters())
  );

  /** The filters as query parameters, e.g. to pass them on. */
  readonly filterParams = computed(() =>
    toPropertyFilterParams(this.filters())
  );

  /** The availability with the desks matching the filters only. */
  readonly filter = (
    availability: FloorPlanAvailabilityDto | undefined
  ): FloorPlanAvailabilityDto | undefined => {
    if (!availability || !this.count()) return availability;
    return {
      ...availability,
      desks: availability.desks.filter(desk =>
        matchesPropertyFilters(
          this.definitions(),
          desk.properties,
          this.filters()
        )
      ),
    };
  };

  setFilters(filters: PropertyFilters) {
    const removed = Object.fromEntries(
      Object.keys(this.params())
        .filter(name => name.startsWith(PROPERTY_FILTER_PARAM_PREFIX))
        .map(name => [name, null])
    );
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { ...removed, ...toPropertyFilterParams(filters) },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
