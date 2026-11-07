import {
  Component,
  computed,
  effect,
  inject,
  Injector,
  input,
  linkedSignal,
  output,
  untracked,
} from '@angular/core';
import {
  apply,
  form,
  FormField,
  maxLength,
  validate,
} from '@angular/forms/signals';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Input } from '@vuestra/components/input';
import { Select } from '@vuestra/components/select';
import { Switch } from '@vuestra/components/switch';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import {
  DeskMarkerData,
  readDeskMarker,
  TeamRefDto,
} from '@vuestra/persons/api';
import { FloorMarker } from '@vuestra/pro/floor-editor';
import { PropertyDefinition } from '@vuestra/properties/api';
import { propertiesSchema } from '@vuestra/properties/shared';
import { PropertyForm } from '@vuestra/properties/ui';
import { sameDesk, toDeskFormModel, toDeskMarkerData } from './desk-form-model';

const I18N = 'persons.deskForm';
/** Maximum length of desk numbers and descriptions, as stored by the backend. */
const MAX_LENGTH = 255;

/**
 * Desk settings of the selected floor editor marker: whether it is a
 * bookable desk, its number (required, unique within the floor plan), a
 * description, whether it is active (e.g. not during maintenance), the values
 * of the organization's desk properties (never required for desks) and the
 * teams it is bookable for. Emits every change of the desk, null if the
 * marker is no desk anymore.
 */
@Component({
  selector: 'floor-plan-desk-form',
  imports: [
    FormField,
    FormFieldImports,
    Input,
    PropertyForm,
    Select,
    Switch,
    TranslocoDirective,
  ],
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
        @let f = form();
        <vx-form-field>
          <label for="desk-number" vxLabel>{{ t('number') }}</label>
          <input
            id="desk-number"
            type="text"
            vxInput
            [formField]="f.number"
            (input)="f.number().markAsTouched()"
          />
          <vx-hint>{{ t('numberHint') }}</vx-hint>
        </vx-form-field>

        <vx-form-field>
          <label for="desk-description" vxLabel>{{ t('description') }}</label>
          <input
            id="desk-description"
            type="text"
            vxInput
            [formField]="f.description"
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

        <vx-form-field>
          <label for="desk-teams" vxLabel>{{ t('teams') }}</label>
          <vx-select
            bindLabel="name"
            bindValue="id"
            id="desk-teams"
            [items]="teamItems()"
            [multiple]="true"
            [placeholder]="t('everyone')"
            [value]="model().teams"
            (valueChange)="setTeams($any($event))"
          />
          <vx-hint>{{ t('teamsHint') }}</vx-hint>
        </vx-form-field>

        @if (propertyDefinitions().length) {
          <div class="flex flex-col gap-3 border-t pt-3">
            <span class="text-sm font-semibold">{{ t('properties') }}</span>
            <property-form
              idPrefix="desk-property"
              [definitions]="propertyDefinitions()"
              [field]="f.properties"
            />
          </div>
        }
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
  /** The desk properties of the organization. */
  readonly definitions = input<readonly PropertyDefinition[]>([]);
  /** The teams of the organization. */
  readonly teams = input<readonly TeamRefDto[]>([]);

  /** The changed desk of the marker, null if it is no bookable desk anymore. */
  readonly deskChange = output<DeskMarkerData | null>();

  private readonly injector = inject(Injector);

  protected readonly propertyDefinitions = computed(() => [
    ...this.definitions(),
  ]);

  /** The teams, and teams the desk is restricted to that no longer exist. */
  protected readonly teamItems = computed(() => {
    const known = new Set(this.teams().map(team => team.id));
    const unknown = this.model()
      .teams.filter(id => !known.has(id))
      .map(id => ({ id, name: this.message('unknownTeam') }));
    return [...this.teams(), ...unknown];
  });

  /** Reset whenever another marker is selected or the marker changes, e.g. by undo. */
  protected readonly model = linkedSignal(() =>
    toDeskFormModel(readDeskMarker(this.marker()), this.definitions())
  );

  /** Built again for other desk properties, as they are fields of the form. */
  protected readonly form = computed(() => {
    const definitions = this.propertyDefinitions();
    return untracked(() =>
      form(
        this.model,
        schemaPath => {
          validate(schemaPath.number, ({ value, valueOf }) => {
            if (!valueOf(schemaPath.bookable)) return undefined;
            const number = value().trim();
            if (!number) {
              return {
                kind: 'required',
                message: this.message('numberRequired'),
              };
            }
            return this.otherNumbers().has(number)
              ? { kind: 'duplicate', message: this.message('numberDuplicate') }
              : undefined;
          });
          maxLength(schemaPath.number, MAX_LENGTH);
          maxLength(schemaPath.description, MAX_LENGTH);
          apply(
            schemaPath.properties,
            propertiesSchema(definitions, { ignoreRequired: true })
          );
        },
        { injector: this.injector }
      )
    );
  });

  constructor() {
    effect(() => {
      const desk = toDeskMarkerData(this.model());
      untracked(() => {
        const stored = readDeskMarker(this.marker());
        if (!sameDesk(desk, stored, this.definitions())) {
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

  protected setTeams(teams: string[] | null) {
    this.model.update(model => ({ ...model, teams: teams ?? [] }));
  }

  private message(key: string): string {
    return this.transloco.translate(`${I18N}.${key}`);
  }
}
