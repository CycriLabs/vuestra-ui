import {
  Component,
  effect,
  inject,
  input,
  linkedSignal,
  output,
  untracked,
} from '@angular/core';
import { form, FormField, maxLength, validate } from '@angular/forms/signals';
import { FloorMarker } from '@vuestra/pro/floor-editor';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Input } from '@vuestra/components/input';
import { Switch } from '@vuestra/components/switch';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { DeskMarkerData, readDeskMarker } from '@vuestra/persons/api';

const I18N = 'persons.deskForm';
/** Maximum length of desk numbers and descriptions, as stored by the backend. */
const MAX_LENGTH = 255;

export interface DeskFormModel {
  bookable: boolean;
  number: string;
  description: string;
  active: boolean;
}

export function toDeskFormModel(desk: DeskMarkerData | null): DeskFormModel {
  return {
    bookable: !!desk,
    number: desk?.number ?? '',
    description: desk?.description ?? '',
    active: desk?.active !== false,
  };
}

/** The desk to store in `FloorMarker.data.desk`, or null if the marker is no bookable desk. */
export function toDeskMarkerData(model: DeskFormModel): DeskMarkerData | null {
  if (!model.bookable) return null;
  return {
    number: model.number,
    ...(model.description.trim() ? { description: model.description } : {}),
    ...(model.active ? {} : { active: false }),
  };
}

/** Whether the desk equals the stored one, once both are in the form's shape. */
function sameDesk(
  desk: DeskMarkerData | null,
  stored: DeskMarkerData | null
): boolean {
  return (
    JSON.stringify(desk) ===
    JSON.stringify(toDeskMarkerData(toDeskFormModel(stored)))
  );
}

/**
 * Desk properties of the selected floor editor marker: whether it is a
 * bookable desk, its number (required, unique within the floor plan), a
 * description and whether it is active (e.g. not during maintenance).
 * Emits every change of the desk, null if the marker is no desk anymore.
 */
@Component({
  selector: 'floor-plan-desk-form',
  imports: [FormField, FormFieldImports, Input, Switch, TranslocoDirective],
  template: `
    <div
      *transloco="let t; prefix: 'persons.deskForm'"
      class="flex flex-col gap-3"
    >
      <div class="flex items-center justify-between gap-2">
        <label class="text-sm font-medium" for="desk-bookable">
          {{ t('bookable') }}
        </label>
        <vx-switch
          id="desk-bookable"
          [checked]="model().bookable"
          (checkedChange)="setBookable($event)"
        />
      </div>

      @if (model().bookable) {
        <vx-form-field>
          <label for="desk-number" vxLabel>{{ t('number') }}</label>
          <input
            id="desk-number"
            type="text"
            vxInput
            [formField]="form.number"
            (input)="form.number().markAsTouched()"
          />
          <vx-hint>{{ t('numberHint') }}</vx-hint>
        </vx-form-field>

        <vx-form-field>
          <label for="desk-description" vxLabel>{{ t('description') }}</label>
          <input
            id="desk-description"
            type="text"
            vxInput
            [formField]="form.description"
            [placeholder]="t('descriptionPlaceholder')"
          />
        </vx-form-field>

        <div class="flex flex-col gap-1">
          <div class="flex items-center justify-between gap-2">
            <label class="text-sm font-medium" for="desk-active">
              {{ t('active') }}
            </label>
            <vx-switch
              id="desk-active"
              [checked]="model().active"
              (checkedChange)="setActive($event)"
            />
          </div>
          <p class="text-muted-foreground text-xs">{{ t('activeHint') }}</p>
        </div>
      }
    </div>
  `,
})
export class DeskMarkerForm {
  private readonly transloco = inject(TranslocoService);

  /** The selected marker. */
  readonly marker = input.required<FloorMarker>();
  /** Desk numbers of the other desks of the floor plan, trimmed. */
  readonly otherNumbers = input<ReadonlySet<string>>(new Set());

  /** The changed desk of the marker, null if it is no bookable desk anymore. */
  readonly deskChange = output<DeskMarkerData | null>();

  /** Reset whenever another marker is selected or the marker changes, e.g. by undo. */
  protected readonly model = linkedSignal(() =>
    toDeskFormModel(readDeskMarker(this.marker()))
  );

  protected readonly form = form(this.model, schemaPath => {
    validate(schemaPath.number, ({ value, valueOf }) => {
      if (!valueOf(schemaPath.bookable)) return undefined;
      const number = value().trim();
      if (!number) {
        return { kind: 'required', message: this.message('numberRequired') };
      }
      return this.otherNumbers().has(number)
        ? { kind: 'duplicate', message: this.message('numberDuplicate') }
        : undefined;
    });
    maxLength(schemaPath.number, MAX_LENGTH);
    maxLength(schemaPath.description, MAX_LENGTH);
  });

  constructor() {
    effect(() => {
      const desk = toDeskMarkerData(this.model());
      untracked(() => {
        if (!sameDesk(desk, readDeskMarker(this.marker()))) {
          this.deskChange.emit(desk);
        }
      });
    });
  }

  protected setBookable(bookable: boolean) {
    this.model.update(model => ({ ...model, bookable }));
  }

  protected setActive(active: boolean) {
    this.model.update(model => ({ ...model, active }));
  }

  private message(key: string): string {
    return this.transloco.translate(`${I18N}.${key}`);
  }
}
