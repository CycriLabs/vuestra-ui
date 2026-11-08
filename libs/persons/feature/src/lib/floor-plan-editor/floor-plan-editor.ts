import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { EmptyState } from '@vuestra/components/empty-state';
import {
  VpFloorEditor,
  FloorMarker,
  FloorMarkerDefaults,
  VpFloorMarkerProperties,
} from '@vuestra/pro/floor-editor';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox, NotificationBox } from '@vuestra/components/notification';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { Tag } from '@vuestra/components/tag';
import { ApiError, ApiErrorDetail } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import {
  DeskMarkerData,
  DeskTypeIcons,
  deskTypeOf,
  FloorPlanLayoutErrorCode,
  readDeskMarker,
  writeDeskMarker,
} from '@vuestra/persons/api';
import { propertyErrorMessages } from '@vuestra/properties/shared';
import { Observable } from 'rxjs';
import { DeskMarkerForm } from './desk-marker-form';
import { FloorPlanEditorStore } from './floor-plan-editor-store';

const I18N = 'persons.floorPlanEditor';

/** Layout errors of the backend with a message of their own. */
const LAYOUT_ERRORS: FloorPlanLayoutErrorCode[] = [
  'FLOOR_PLAN_LAYOUT_INVALID',
  'DESK_NUMBER_BLANK',
  'DESK_NUMBER_TOO_LONG',
  'DESK_NUMBER_DUPLICATE',
  'DESK_DESCRIPTION_TOO_LONG',
  'DESK_MARKER_DUPLICATE',
  'DESK_HAS_UPCOMING_BOOKINGS',
  'DESK_TEAM_INVALID',
  'DESK_TYPE_INVALID',
  'ROOM_CAPACITY_INVALID',
];

/** Markers added with the marker tool start as desks. */
const DESK_MARKER_DEFAULTS: FloorMarkerDefaults = { icon: 'chair', size: 28 };

/**
 * Edits the layout of a floor plan: walls, furniture, background images and
 * the bookable desks, which are markers with a desk number. Admins and owners
 * only; changes are kept until saved or discarded, leaving asks first.
 */
@Component({
  selector: 'floor-plan-editor',
  imports: [
    RouterLink,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    DeskMarkerForm,
    EmptyState,
    VpFloorEditor,
    VpFloorMarkerProperties,
    FeatureShellActions,
    Icon,
    NotificationBox,
    SkeletonComponent,
    Tag,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons.floorPlanEditor'">
      @if (store.notFound()) {
        <vx-empty-state
          icon="domain_disabled"
          [text]="t('notFoundText')"
          [title]="t('notFoundTitle')"
        />
      } @else if (store.organizationQuery.isError()) {
        <vx-api-error-box [query]="store.organizationQuery" />
      } @else if (store.floorPlanQuery.isError()) {
        <vx-api-error-box [query]="store.floorPlanQuery" />
      } @else if (!store.organization() || !store.floorPlan()) {
        <div class="flex flex-col gap-3">
          <vx-skeleton height="24px" width="240px" />
          <vx-skeleton height="480px" width="100%" />
        </div>
      } @else if (!store.canManage()) {
        <vx-empty-state
          icon="lock"
          [text]="t('readOnlyText')"
          [title]="t('readOnlyTitle')"
        >
          <a
            slot="actions"
            vx-button
            [queryParams]="{
              organization: store.organizationId(),
              floorPlan: store.floorPlanId(),
            }"
            [routerLink]="['/organizations', 'desk-booking']"
          >
            <vx-icon>event_seat</vx-icon> {{ t('openBooking') }}
          </a>
        </vx-empty-state>
      } @else if (store.floorPlan(); as floorPlan) {
        <ng-container *vxShellActions>
          <a
            variant="outline"
            vx-button
            [routerLink]="['/organizations', store.organizationId()]"
          >
            <vx-icon>arrow_back</vx-icon> {{ t('back') }}
          </a>
          <button
            variant="outline"
            vx-button
            [disabled]="!store.dirty() || store.saving()"
            (click)="store.discard()"
          >
            <vx-icon>undo</vx-icon> {{ t('discard') }}
          </button>
          <button
            vx-button
            [disabled]="
              !store.dirty() || store.saving() || store.invalidDesks() > 0
            "
            (click)="store.save()"
          >
            <vx-icon>save</vx-icon> {{ t('save') }}
          </button>
        </ng-container>

        <div class="flex flex-col gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-lg font-semibold">{{ floorPlan.name }}</h2>
            <span class="text-muted-foreground text-sm">{{
              floorPlan.building
            }}</span>
            <span class="grow"></span>
            <vx-tag variant="primary">
              <vx-icon class="text-base">chair</vx-icon>
              {{ t('bookableDesks', { count: store.desks().length }) }}
            </vx-tag>
            @if (store.inactiveDesks()) {
              <vx-tag variant="warning">
                {{ t('inactiveDesks', { count: store.inactiveDesks() }) }}
              </vx-tag>
            }
            @if (store.invalidDesks()) {
              <vx-tag variant="error">
                {{ t('invalidDesks', { count: store.invalidDesks() }) }}
              </vx-tag>
            }
            @if (store.dirty()) {
              <vx-tag>{{ t('unsaved') }}</vx-tag>
            }
          </div>
          <p class="text-muted-foreground text-sm">{{ t('hint') }}</p>

          @if (store.conflict()) {
            <vx-notification-box type="warning">
              <div class="flex flex-wrap items-center gap-3">
                <span class="grow">{{ t('conflict') }}</span>
                <button
                  size="sm"
                  variant="outline"
                  vx-button
                  (click)="store.reloadAfterConflict()"
                >
                  <vx-icon>refresh</vx-icon> {{ t('reload') }}
                </button>
              </div>
            </vx-notification-box>
          }
          @if (store.layoutErrors().length) {
            <vx-notification-box type="error">
              <p class="font-medium">{{ t('layoutErrorsTitle') }}</p>
              <ul class="mt-1 list-inside list-disc">
                @for (error of store.layoutErrors(); track $index) {
                  <li>{{ layoutError(error) }}</li>
                }
              </ul>
            </vx-notification-box>
          }

          <vp-floor-editor
            class="min-h-[40rem]"
            [imageResolver]="store.resolveImage"
            [imageUpload]="store.uploadImage"
            [markerDefaults]="markerDefaults"
            [(plan)]="store.plan"
          >
            <ng-template let-marker let-update="update" vpFloorMarkerProperties>
              <floor-plan-desk-form
                [definitions]="store.definitions()"
                [marker]="marker"
                [otherNumbers]="store.otherNumbers(marker.id)"
                [teams]="store.teams()"
                (deskChange)="update(deskPatch(marker, $event), true)"
              />
            </ng-template>
          </vp-floor-editor>
        </div>
      }
    </ng-container>
  `,
  providers: [FloorPlanEditorStore],
  host: {
    '(window:beforeunload)': 'onBeforeUnload($event)',
  },
})
export class FloorPlanEditor {
  private readonly transloco = inject(TranslocoService);
  protected readonly store = inject(FloorPlanEditorStore);
  protected readonly markerDefaults = DESK_MARKER_DEFAULTS;

  /**
   * The marker patch for a changed desk: the desk goes to `data.desk`, the
   * desk number becomes the marker label.
   */
  protected deskPatch(
    marker: FloorMarker,
    desk: DeskMarkerData | null
  ): Partial<FloorMarker> {
    const { data } = writeDeskMarker(marker, desk) as FloorMarker;
    if (!desk) return { data };
    // a marker that changes its type shows the icon of the new type
    const type = deskTypeOf(desk);
    const previous = readDeskMarker(marker);
    return previous && deskTypeOf(previous) === type
      ? { data, label: desk.number }
      : { data, label: desk.number, icon: DeskTypeIcons[type] };
  }

  /** A layout violation reported by the backend, by its code. */
  protected layoutError(error: ApiErrorDetail): string {
    if (error.code?.startsWith('PROPERTY_')) return this.propertyError(error);
    const code = error.code as FloorPlanLayoutErrorCode | undefined;
    if (!code || !LAYOUT_ERRORS.includes(code)) return error.message;
    return this.transloco.translate(`${I18N}.layoutErrors.${code}`, {
      desk: this.deskOf(code, error) ?? '–',
    });
  }

  private deskOf(code: string, error: ApiErrorDetail): unknown {
    if (code === 'DESK_HAS_UPCOMING_BOOKINGS') {
      return this.store.savedDeskNumber(String(error.value));
    }
    if (code === 'DESK_TEAM_INVALID') {
      return this.store.deskNumberAt(error.source);
    }
    return error.value;
  }

  /** A rejected desk property value, with the desk and the property. */
  private propertyError(error: ApiErrorDetail): string {
    const [message] = propertyErrorMessages(
      new ApiError(error.message, 400, [error]),
      (key, params) => this.transloco.translate(key, params)
    );
    const key = /\.properties\.([^.[\]]+)$/.exec(String(error.source))?.[1];
    const property = Object.values(this.store.definitions())
      .flat()
      .find(definition => definition.key === key);
    return this.transloco.translate(`${I18N}.layoutErrors.PROPERTY`, {
      desk: this.store.deskNumberAt(error.source) ?? '–',
      property: property?.name ?? key ?? '–',
      message,
    });
  }

  /** Leave guard of the route: asks first if there are unsaved changes. */
  confirmLeave(): Observable<boolean> {
    return this.store.confirmLeave();
  }

  protected onBeforeUnload(event: BeforeUnloadEvent) {
    if (this.store.dirty()) {
      event.preventDefault();
    }
  }
}
