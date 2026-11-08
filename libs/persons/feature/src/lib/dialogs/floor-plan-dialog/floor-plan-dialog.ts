import { Component, inject, signal } from '@angular/core';
import {
  disabled,
  form,
  FormField,
  FormRoot,
  max,
  min,
  required,
  validate,
} from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { Select } from '@vuestra/components/select';
import { SelectButtonImports } from '@vuestra/components/select-button';
import { Switch } from '@vuestra/components/switch';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import {
  DAYS_OF_WEEK,
  DayOfWeek,
  FloorPlanDto,
  TeamRefDto,
  timeOptions,
  toHourMinute,
  UpdateFloorPlanDto,
} from '@vuestra/persons/api';

export interface FloorPlanDialogData {
  /** The floor plan to edit; creates a new one if not given. */
  floorPlan?: FloorPlanDto;
  /** The teams of the organization, to restrict an existing floor plan to. */
  teams?: readonly TeamRefDto[];
}

interface FloorPlanModel {
  name: string;
  building: string;
  bookableWeekdays: DayOfWeek[];
  /** Empty for no cap. */
  capacityPercent: number | null;
  /** `HH:mm` */
  opensAt: string;
  closesAt: string;
  teamIds: string[];
  hiddenFromOthers: boolean;
}

/** Capacity of floor plans without cap. */
const NO_CAP = 100;
/** Opening hours of new floor plans. */
const DEFAULT_OPENS_AT = '07:00';
const DEFAULT_CLOSES_AT = '20:00';

/**
 * Creates a floor plan or edits one: name, building and its booking rules,
 * i.e. the bookable weekdays and an optional cap on the share of desks booked
 * at the same time, and the opening hours within which meeting rooms can be
 * booked. Existing floor plans can be restricted to teams and then
 * hidden from everybody else. Closes with the values to save, or `null` on
 * cancel; saving is up to the caller.
 */
@Component({
  selector: 'floor-plan-dialog',
  imports: [
    FormField,
    FormRoot,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    Select,
    SelectButtonImports,
    Switch,
    TranslocoDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'persons.floorPlanDialog'"
      [formRoot]="form"
    >
      <div icon="floor" vx-dialog-title>
        {{ t(isEdit ? 'editTitle' : 'createTitle') }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-3">
          <vx-form-field>
            <label for="floor-plan-name" vxLabel>{{ t('name') }}</label>
            <input
              id="floor-plan-name"
              type="text"
              vxInput
              [formField]="form.name"
            />
            <vx-hint>{{ t('nameHint') }}</vx-hint>
          </vx-form-field>

          <vx-form-field>
            <label for="floor-plan-building" vxLabel>
              {{ t('building') }}
            </label>
            <input
              id="floor-plan-building"
              type="text"
              vxInput
              [formField]="form.building"
            />
          </vx-form-field>

          <vx-form-field>
            <span id="floor-plan-weekdays-label" vxLabel>
              {{ t('bookableWeekdays') }}
            </span>
            <vx-select-button
              aria-labelledby="floor-plan-weekdays-label"
              class="flex-wrap"
              id="floor-plan-weekdays"
              multiple
              [formField]="form.bookableWeekdays"
            >
              @for (day of days; track day) {
                <vx-select-button-option
                  [attr.aria-label]="t('weekdays.' + day)"
                  [value]="day"
                >
                  {{ t('weekdaysShort.' + day) }}
                </vx-select-button-option>
              }
            </vx-select-button>
          </vx-form-field>

          <vx-form-field>
            <label for="floor-plan-capacity" vxLabel>
              {{ t('capacityPercent') }}
            </label>
            <input
              id="floor-plan-capacity"
              step="1"
              type="number"
              vxInput
              [formField]="form.capacityPercent"
              [placeholder]="t('noCap')"
            />
            <vx-hint>{{ t('capacityPercentHint') }}</vx-hint>
          </vx-form-field>

          <div class="grid grid-cols-2 gap-3">
            <vx-form-field>
              <label for="floor-plan-opens-at" vxLabel>{{
                t('opensAt')
              }}</label>
              <vx-select
                id="floor-plan-opens-at"
                [clearable]="false"
                [formField]="form.opensAt"
                [items]="times"
              />
            </vx-form-field>
            <vx-form-field>
              <label for="floor-plan-closes-at" vxLabel>
                {{ t('closesAt') }}
              </label>
              <vx-select
                id="floor-plan-closes-at"
                [clearable]="false"
                [formField]="form.closesAt"
                [items]="times"
              />
            </vx-form-field>
            <vx-hint class="col-span-2">{{ t('openingHoursHint') }}</vx-hint>
          </div>

          @if (isEdit) {
            <vx-form-field>
              <label for="floor-plan-teams" vxLabel>{{ t('teams') }}</label>
              <vx-select
                bindLabel="name"
                bindValue="id"
                id="floor-plan-teams"
                [formField]="form.teamIds"
                [items]="teams"
                [multiple]="true"
                [placeholder]="t('everyone')"
              />
              <vx-hint>{{ t('teamsHint') }}</vx-hint>
            </vx-form-field>

            <div class="flex flex-col gap-1">
              <div class="flex items-center justify-between gap-2">
                <label class="text-sm font-medium" for="floor-plan-hidden">
                  {{ t('hiddenFromOthers') }}
                </label>
                <vx-switch
                  id="floor-plan-hidden"
                  [formField]="form.hiddenFromOthers"
                />
              </div>
              <p class="text-muted-foreground text-xs">
                {{ t('hiddenFromOthersHint') }}
              </p>
            </div>
          }
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          (click)="dialogRef.close(null)"
        >
          {{ t('cancel') }}
        </button>
        <button type="submit" vx-button>
          <vx-icon>{{ isEdit ? 'save' : 'add' }}</vx-icon>
          {{ t(isEdit ? 'save' : 'create') }}
        </button>
      </div>
    </form>
  `,
})
export class FloorPlanDialog {
  private readonly transloco = inject(TranslocoService);
  protected readonly dialogRef =
    inject<DialogRef<UpdateFloorPlanDto | null>>(DialogRef);
  private readonly data = inject<FloorPlanDialogData | null>(DIALOG_DATA, {
    optional: true,
  });

  protected readonly isEdit = !!this.data?.floorPlan;
  protected readonly days = DAYS_OF_WEEK;
  protected readonly times = timeOptions();
  protected readonly teams = [...(this.data?.teams ?? [])];

  protected readonly model = signal<FloorPlanModel>(
    toModel(this.data?.floorPlan)
  );

  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.name);
      required(schemaPath.building);
      validate(schemaPath.bookableWeekdays, ({ value }) =>
        value().length
          ? undefined
          : {
              kind: 'no-weekday',
              message: this.transloco.translate(
                'persons.floorPlanDialog.noWeekday'
              ),
            }
      );
      validate(schemaPath.closesAt, ({ value, valueOf }) =>
        value() > valueOf(schemaPath.opensAt)
          ? undefined
          : {
              kind: 'opening-hours',
              message: this.transloco.translate(
                'persons.floorPlanDialog.openingHoursInvalid'
              ),
            }
      );
      min(schemaPath.capacityPercent, 1);
      max(schemaPath.capacityPercent, NO_CAP);
      // only floor plans restricted to teams can be hidden from others
      disabled(
        schemaPath.hiddenFromOthers,
        ({ valueOf }) => valueOf(schemaPath.teamIds).length === 0
      );
    },
    {
      submission: {
        action: async f => {
          const {
            name,
            building,
            bookableWeekdays,
            capacityPercent,
            opensAt,
            closesAt,
            teamIds,
            hiddenFromOthers,
          } = f().value();
          this.dialogRef.close({
            name: name.trim(),
            building: building.trim(),
            bookableWeekdays,
            capacityPercent: capacityPercent || NO_CAP,
            opensAt,
            closesAt,
            ...(this.isEdit && {
              teamIds,
              hiddenFromOthers: teamIds.length > 0 && hiddenFromOthers,
            }),
          });
          return undefined;
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );
}

function toModel(floorPlan?: FloorPlanDto): FloorPlanModel {
  const capacity = floorPlan?.capacityPercent ?? NO_CAP;
  return {
    name: floorPlan?.name ?? '',
    building: floorPlan?.building ?? '',
    bookableWeekdays: floorPlan?.bookableWeekdays?.length
      ? [...floorPlan.bookableWeekdays]
      : [...DAYS_OF_WEEK],
    capacityPercent: capacity < NO_CAP ? capacity : null,
    opensAt: toHourMinute(floorPlan?.opensAt) || DEFAULT_OPENS_AT,
    closesAt: toHourMinute(floorPlan?.closesAt) || DEFAULT_CLOSES_AT,
    teamIds: [...(floorPlan?.teamIds ?? [])],
    hiddenFromOthers: floorPlan?.hiddenFromOthers ?? false,
  };
}
