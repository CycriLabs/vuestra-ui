import { Component, computed, effect, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { DatePicker } from '@vuestra/components/date-picker';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { ApiErrorBox, NotificationBox } from '@vuestra/components/notification';
import { Select } from '@vuestra/components/select';
import { SelectButtonImports } from '@vuestra/components/select-button';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { TabNavImports } from '@vuestra/components/tabs';
import { TranslocoDirective, TranslocoPipe } from '@vuestra/core/i18n';
import { DeskTypeIcons, DeskTypeMapping } from '@vuestra/persons/api';
import { parseISO } from 'date-fns';
import { isoDate } from '../desk-booking/desk-booking-model';
import { DeskOccupancy } from './desk-occupancy';
import { DeskPresenceReport } from './desk-presence-report';
import {
  ANALYTICS_TAB_PATHS,
  DeskAnalyticsStore,
} from './desk-analytics-store';

/**
 * Desk booking analytics of an organization for its admins and owners: the
 * occupancy and the presence report as tabs, filtered by date range and
 * floor plan, each exported as CSV. Employees are sent back to the
 * organization.
 */
@Component({
  selector: 'desk-analytics',
  imports: [
    ApiErrorBox,
    Button,
    DatePicker,
    DeskOccupancy,
    DeskPresenceReport,
    FeatureShellActions,
    FormFieldImports,
    Icon,
    LoadingButtonDirective,
    NotificationBox,
    RouterLink,
    Select,
    SelectButtonImports,
    SkeletonComponent,
    TabNavImports,
    TranslocoDirective,
    TranslocoPipe,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons.deskAnalytics'">
      <ng-container *vxShellActions>
        <a routerLink="../.." variant="outline" vx-button>
          <vx-icon>arrow_back</vx-icon> {{ store.organization()?.name }}
        </a>
        <button
          data-test="export"
          variant="outline"
          vx-button
          [disabled]="store.exportMutation.isPending() || !store.canExport()"
          [loading]="store.exportMutation.isPending()"
          (click)="store.export()"
        >
          <vx-icon>download</vx-icon> {{ t('export') }}
        </button>
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('refresh')"
          (click)="store.reload()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
      </ng-container>

      <div class="flex flex-col gap-4">
        <nav vx-tab-nav-bar [attr.aria-label]="t('tabs')">
          <a
            queryParamsHandling="preserve"
            vxTabLink
            [routerLink]="['..', paths.OCCUPANCY]"
          >
            {{ t('occupancyTab') }}
          </a>
          <a
            queryParamsHandling="preserve"
            vxTabLink
            [routerLink]="['..', paths.PRESENCE]"
          >
            {{ t('presenceTab') }}
          </a>
        </nav>

        <div
          class="flex flex-wrap items-end gap-3"
          role="search"
          [attr.aria-label]="t('filter.label')"
        >
          @if (store.types().length > 1) {
            <vx-form-field>
              <span id="desk-analytics-type-label" vxLabel>
                {{ t('filter.type') }}
              </span>
              <vx-select-button
                aria-labelledby="desk-analytics-type-label"
                class="flex-wrap"
                id="desk-analytics-type"
                [value]="store.type()"
                (valueChange)="store.setType($any($event))"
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
          <vx-form-field class="w-56">
            <label for="desk-analytics-floor-plan" vxLabel>
              {{ t('filter.floorPlan') }}
            </label>
            <vx-select
              bindLabel="name"
              bindValue="id"
              id="desk-analytics-floor-plan"
              [items]="store.floorPlans()"
              [placeholder]="t('filter.allFloorPlans')"
              [value]="store.floorPlan()"
              (valueChange)="store.setFloorPlan($event)"
            />
          </vx-form-field>
          <vx-form-field class="w-44">
            <label for="desk-analytics-from" vxLabel>
              {{ t('filter.from') }}
            </label>
            <vx-date-picker
              id="desk-analytics-from"
              [max]="to()"
              [value]="from()"
              (valueChange)="store.setFrom(toIso($event))"
            />
          </vx-form-field>
          <vx-form-field class="w-44">
            <label for="desk-analytics-to" vxLabel>
              {{ t('filter.to') }}
            </label>
            <vx-date-picker
              id="desk-analytics-to"
              [min]="from()"
              [value]="to()"
              (valueChange)="store.setTo(toIso($event))"
            />
          </vx-form-field>
        </div>

        @if (!store.rangeValid()) {
          <vx-notification-box data-test="range-invalid" type="warning">
            {{ t('rangeInvalid', { days: store.maxDays() }) }}
          </vx-notification-box>
        } @else if (store.tab() === 'OCCUPANCY') {
          @if (store.occupancyQuery.isError()) {
            <vx-api-error-box [query]="store.occupancyQuery" />
          } @else if (store.occupancyQuery.data(); as occupancy) {
            <desk-occupancy [occupancy]="occupancy" [rooms]="store.isRoom()" />
          } @else {
            <vx-skeleton height="480px" width="100%" />
          }
        } @else if (store.settingsQuery.isError()) {
          <vx-api-error-box [query]="store.settingsQuery" />
        } @else if (store.presenceReportEnabled() === false) {
          <vx-notification-box data-test="presence-disabled" type="info">
            {{ t('presence.disabled') }}
            <a class="underline" routerLink="../..">
              {{ t('presence.toSettings') }}
            </a>
          </vx-notification-box>
        } @else if (store.presenceQuery.isError()) {
          <vx-api-error-box [query]="store.presenceQuery" />
        } @else if (store.presenceQuery.data(); as report) {
          <desk-presence-report [report]="report" [rooms]="store.isRoom()" />
        } @else {
          <vx-skeleton height="320px" width="100%" />
        }
      </div>
    </ng-container>
  `,
  providers: [DeskAnalyticsStore],
})
export class DeskAnalytics {
  protected readonly store = inject(DeskAnalyticsStore);
  protected readonly typeIcons = DeskTypeIcons;
  protected readonly typeLabels = DeskTypeMapping;
  protected readonly paths = ANALYTICS_TAB_PATHS;

  protected readonly from = computed(() => parseISO(this.store.from()));
  protected readonly to = computed(() => parseISO(this.store.to()));

  constructor() {
    const router = inject(Router);
    const route = inject(ActivatedRoute);
    effect(() => {
      if (this.store.organizationsQuery.isSuccess() && !this.store.isAdmin()) {
        router.navigate(['../..'], { relativeTo: route, replaceUrl: true });
      }
    });
  }

  protected toIso(date: Date | null): string | null {
    return date ? isoDate(date) : null;
  }
}
