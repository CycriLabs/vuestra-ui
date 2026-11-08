import { Component, computed, effect, inject, input } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { ApiErrorBox } from '@vuestra/components/notification';
import {
  CellDef,
  DataTable,
  TableColumn,
  templateColumn,
  textColumn,
} from '@vuestra/components/table';
import { Tag } from '@vuestra/components/tag';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import {
  DAYS_OF_WEEK,
  FloorPlanClosureDto,
  FloorPlanDto,
  OrganizationDto,
} from '@vuestra/persons/api';
import { today } from '../desk-booking/desk-booking-model';
import { FloorPlansSectionStore } from './floor-plans-section-store';

const I18N = 'persons.floorPlans';

/** Route of the floor plan editor, relative to the organization details. */
export function floorPlanEditorLink(floorPlan: FloorPlanDto): string[] {
  return ['floor-plans', floorPlan.id, 'edit'];
}

/** Route of the desk booking page, relative to the organization details. */
export function deskBookingLink(): string[] {
  return ['..', 'desk-booking'];
}

/**
 * The floor plans of an organization. Admins and owners open a plan in the
 * editor and create, rename and delete plans; everybody else opens it for
 * desk booking.
 */
@Component({
  selector: 'organization-floor-plans',
  imports: [
    RouterLink,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    CardImports,
    CellDef,
    DataTable,
    Icon,
    MenuImports,
    Tag,
  ],
  template: `
    <vx-card
      *transloco="let t; prefix: 'persons.floorPlans'"
      class="gap-4 py-4"
      role="region"
      [attr.aria-label]="t('title')"
    >
      <vx-card-header class="gap-3 px-4">
        <vx-card-title>{{ t('title') }}</vx-card-title>
        @if (store.isAdmin()) {
          <a routerLink="desk-bookings" size="sm" variant="outline" vx-button>
            <vx-icon>event_note</vx-icon> {{ t('allBookings') }}
          </a>
          <a routerLink="desk-analytics" size="sm" variant="outline" vx-button>
            <vx-icon>monitoring</vx-icon> {{ t('analytics') }}
          </a>
        }
        @if (store.canManage()) {
          <button
            size="sm"
            vx-button
            [disabled]="store.saving()"
            (click)="onCreate()"
          >
            <vx-icon>add</vx-icon> {{ t('create') }}
          </button>
        }
      </vx-card-header>

      @if (floorPlansQuery.isError()) {
        <vx-card-content class="px-4">
          <vx-api-error-box [query]="floorPlansQuery" />
        </vx-card-content>
      } @else {
        <vx-data-table
          [columns]="columns()"
          [data]="store.floorPlans()"
          [emptyLabel]="I18N + '.empty'"
          [loading]="floorPlansQuery.isPending()"
          [loadingLabel]="I18N + '.loading'"
          [paginate]="false"
          [rowId]="rowId"
          (rowClick)="open($event)"
        >
          <ng-template let-floorPlan vxCellDef="name">
            <a
              class="text-primary font-medium hover:underline"
              [queryParams]="linkParams(floorPlan)"
              [routerLink]="link(floorPlan)"
              (click)="$event.stopPropagation()"
            >
              {{ floorPlan.name }}
            </a>
          </ng-template>

          <ng-template let-floorPlan vxCellDef="floors">
            {{ floorNames(floorPlan) }}
          </ng-template>

          <ng-template let-floorPlan vxCellDef="desks">
            <span class="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>{{ floorPlan.deskCount }}</span>
              @if (floorPlan.parkingSpaceCount) {
                <span
                  class="inline-flex items-center gap-1"
                  data-test="parking-space-count"
                  [attr.title]="
                    t('parkingSpaces', { count: floorPlan.parkingSpaceCount })
                  "
                >
                  <vx-icon class="text-base">local_parking</vx-icon>
                  {{ floorPlan.parkingSpaceCount }}
                </span>
              }
              @if (floorPlan.meetingRoomCount) {
                <span
                  class="inline-flex items-center gap-1"
                  data-test="meeting-room-count"
                  [attr.title]="
                    t('meetingRooms', { count: floorPlan.meetingRoomCount })
                  "
                >
                  <vx-icon class="text-base">meeting_room</vx-icon>
                  {{ floorPlan.meetingRoomCount }}
                </span>
              }
            </span>
          </ng-template>

          <ng-template let-floorPlan vxCellDef="rules">
            <div class="flex flex-wrap gap-1">
              @if (closedToday(floorPlan); as closure) {
                <vx-tag variant="warning" [attr.title]="closure.reason || null">
                  {{ t('closedToday') }}
                </vx-tag>
              }
              @if (floorPlan.capacityPercent < 100) {
                <vx-tag variant="info">
                  {{ t('capacity', { percent: floorPlan.capacityPercent }) }}
                </vx-tag>
              }
              @if (weekdays(floorPlan); as days) {
                <vx-tag>{{ days }}</vx-tag>
              }
              @if (store.teamNames(floorPlan); as teams) {
                <vx-tag variant="secondary">
                  {{
                    t(floorPlan.hiddenFromOthers ? 'onlyHidden' : 'only', {
                      teams,
                    })
                  }}
                </vx-tag>
              }
            </div>
          </ng-template>

          <ng-template let-floorPlan vxCellDef="actions">
            <button
              variant="none"
              vx-button
              [attr.aria-label]="t('actions', { floorPlan: floorPlan.name })"
              [vxMenuTrigger]="floorPlanMenu"
              (click)="$event.stopPropagation()"
            >
              <vx-icon>more_horiz</vx-icon>
            </button>
            <vx-menu #floorPlanMenu="ngMenu">
              <ng-template ngMenuContent>
                <button value="edit" vxMenuItem (click)="open(floorPlan)">
                  <vx-icon>edit_square</vx-icon>
                  <span>{{ t('editLayout') }}</span>
                </button>
                <button value="rename" vxMenuItem (click)="onRename(floorPlan)">
                  <vx-icon>edit</vx-icon>
                  <span>{{ t('rename') }}</span>
                </button>
                <button
                  value="closures"
                  vxMenuItem
                  (click)="onClosures(floorPlan)"
                >
                  <vx-icon>event_busy</vx-icon>
                  <span>{{ t('closures') }}</span>
                </button>
                <button value="delete" vxMenuItem (click)="onDelete(floorPlan)">
                  <vx-icon>delete</vx-icon>
                  <span>{{ t('delete') }}</span>
                </button>
              </ng-template>
            </vx-menu>
          </ng-template>
        </vx-data-table>
      }
    </vx-card>
  `,
  providers: [FloorPlansSectionStore],
})
export class FloorPlansSection {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly transloco = inject(TranslocoService);
  protected readonly store = inject(FloorPlansSectionStore);

  /** The organization whose floor plans are shown. */
  readonly organization = input.required<OrganizationDto>();

  protected readonly I18N = I18N;
  protected readonly floorPlansQuery = this.store.floorPlansQuery;

  protected readonly columns = computed<TableColumn<FloorPlanDto>[]>(() => [
    templateColumn<FloorPlanDto>('name', `${I18N}.name`),
    textColumn<FloorPlanDto, 'building'>('building', `${I18N}.building`, {
      sortable: false,
    }),
    templateColumn<FloorPlanDto>('floors', `${I18N}.floors`),
    templateColumn<FloorPlanDto>('desks', `${I18N}.desks`),
    templateColumn<FloorPlanDto>('rules', `${I18N}.rules`),
    ...(this.store.canManage()
      ? [
          templateColumn<FloorPlanDto>('actions', `${I18N}.actionsColumn`, {
            align: 'end',
            width: '4rem',
          }),
        ]
      : []),
  ]);

  protected readonly rowId = (floorPlan: FloorPlanDto) => floorPlan.id;

  constructor() {
    effect(() => this.store.organization.set(this.organization()));
  }

  protected floorNames(floorPlan: FloorPlanDto): string {
    return (
      floorPlan.floors
        .map(f => f.name)
        .filter(Boolean)
        .join(', ') || '–'
    );
  }

  /** The closure covering today, if any. */
  protected closedToday(floorPlan: FloorPlanDto): FloorPlanClosureDto | null {
    const day = today();
    return (
      floorPlan.closures?.find(
        closure => closure.from <= day && day <= closure.until
      ) ?? null
    );
  }

  /** The short names of the bookable weekdays, unless every day is. */
  protected weekdays(floorPlan: FloorPlanDto): string {
    const days = floorPlan.bookableWeekdays ?? DAYS_OF_WEEK;
    if (days.length === DAYS_OF_WEEK.length) {
      return '';
    }
    return DAYS_OF_WEEK.filter(day => days.includes(day))
      .map(day =>
        this.transloco.translate(`persons.floorPlanDialog.weekdaysShort.${day}`)
      )
      .join(', ');
  }

  /** Admins and owners open the editor, everybody else the desk booking. */
  protected link(floorPlan: FloorPlanDto): string[] {
    return this.store.canManage()
      ? floorPlanEditorLink(floorPlan)
      : deskBookingLink();
  }

  protected linkParams(floorPlan: FloorPlanDto): Record<string, string> | null {
    return this.store.canManage()
      ? null
      : { organization: floorPlan.organizationId, floorPlan: floorPlan.id };
  }

  protected open(floorPlan: FloorPlanDto) {
    this.router.navigate(this.link(floorPlan), {
      relativeTo: this.route,
      queryParams: this.linkParams(floorPlan),
    });
  }

  /** Creates a floor plan and opens it in the editor. */
  protected onCreate() {
    this.store.openCreateDialog().subscribe(floorPlan =>
      this.store.createMutation.mutate(floorPlan, {
        onSuccess: created =>
          this.router.navigate(floorPlanEditorLink(created), {
            relativeTo: this.route,
          }),
      })
    );
  }

  protected onRename(floorPlan: FloorPlanDto) {
    this.store
      .openRenameDialog(floorPlan)
      .subscribe(changes =>
        this.store.renameMutation.mutate({ floorPlan, changes })
      );
  }

  protected onClosures(floorPlan: FloorPlanDto) {
    this.store.openClosuresDialog(floorPlan).subscribe();
  }

  protected onDelete(floorPlan: FloorPlanDto) {
    this.store
      .confirmDelete(floorPlan)
      .subscribe(() => this.store.deleteMutation.mutate(floorPlan));
  }
}
