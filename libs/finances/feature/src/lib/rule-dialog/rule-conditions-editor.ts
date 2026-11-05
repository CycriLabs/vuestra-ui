import { Component, computed, inject, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { Select } from '@vuestra/components/select';
import { SelectButtonImports } from '@vuestra/components/select-button';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { RuleOperator } from '@vuestra/finances/api';
import {
  CONDITION_OPERATORS,
  CONDITION_VALUE_KINDS,
  ConditionModel,
  LeafConditionType,
  needsValue,
  newCondition,
  newGroup,
} from './rule-model';
import { RuleValueField } from './rule-value-field';

const CONDITION_TYPES = Object.keys(CONDITION_OPERATORS) as LeafConditionType[];

function hasAmount(conditions: ConditionModel[]): boolean {
  return conditions.some(
    condition => condition.type === 'AMOUNT' || hasAmount(condition.conditions)
  );
}

/**
 * Conditions of a rule and whether all or any of them have to match. Groups
 * of conditions are edited by a nested editor.
 */
@Component({
  selector: 'rule-conditions-editor',
  imports: [
    SelectButtonImports,
    FormField,
    Button,
    Icon,
    Select,
    TranslocoDirective,
    RuleValueField,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-rules'">
      @if (conditions()().value().length > 1) {
        <vx-select-button
          class="self-start"
          [attr.aria-label]="t('match')"
          [formField]="match()"
        >
          <vx-select-button-option value="AND">
            {{ t('match-AND') }}
          </vx-select-button-option>
          <vx-select-button-option value="OR">
            {{ t('match-OR') }}
          </vx-select-button-option>
        </vx-select-button>
      }

      @for (condition of conditions(); track condition) {
        @let type = condition.type().value();
        @if (type === 'COMPOUND') {
          <div class="grid grid-cols-[1fr_auto] items-start gap-2">
            <rule-conditions-editor
              class="rounded-md border p-3"
              [conditions]="condition.conditions"
              [match]="condition.operator"
              [nested]="true"
            />
            <button
              size="icon"
              type="button"
              variant="none"
              vx-button
              [attr.aria-label]="t('remove-group')"
              [disabled]="conditions()().value().length === 1"
              (click)="remove($index)"
            >
              <vx-icon>close</vx-icon>
            </button>
          </div>
        } @else {
          <div class="grid grid-cols-[9rem_10rem_1fr_auto] items-start gap-2">
            <vx-select
              bindLabel="name"
              bindValue="id"
              [ariaLabel]="t('condition-type')"
              [clearable]="false"
              [items]="conditionTypes()"
              [searchable]="false"
              [value]="type"
              (valueChange)="setType($index, $event)"
            />
            <vx-select
              bindLabel="name"
              bindValue="id"
              [ariaLabel]="t('operator')"
              [clearable]="false"
              [formField]="condition.operator"
              [items]="operators()[type]"
              [searchable]="false"
            />
            @if (hasValue(condition.operator().value())) {
              <rule-value-field
                [ariaLabel]="t('value')"
                [field]="condition.value"
                [kind]="valueKinds[type]"
              />
            } @else {
              <span></span>
            }
            <button
              size="icon"
              type="button"
              variant="none"
              vx-button
              [attr.aria-label]="t('remove-condition')"
              [disabled]="conditions()().value().length === 1"
              (click)="remove($index)"
            >
              <vx-icon>close</vx-icon>
            </button>
          </div>
        }
      }
      @if (amountHint()) {
        <span class="text-muted-foreground text-xs">{{
          t('amount-hint')
        }}</span>
      }

      <div class="flex gap-2">
        <button
          size="sm"
          type="button"
          variant="outline"
          vx-button
          (click)="add()"
        >
          <vx-icon>add</vx-icon>
          {{ t('add-condition') }}
        </button>
        <button
          size="sm"
          type="button"
          variant="outline"
          vx-button
          (click)="addGroup()"
        >
          <vx-icon>add</vx-icon>
          {{ t('add-group') }}
        </button>
      </div>
    </ng-container>
  `,
  host: { class: 'flex flex-col gap-2' },
})
export class RuleConditionsEditor {
  private readonly transloco = inject(TranslocoService);

  readonly conditions = input.required<FieldTree<ConditionModel[]>>();
  /** Whether all (AND) or any (OR) of the conditions have to match. */
  readonly match = input.required<FieldTree<RuleOperator>>();
  /** Whether the editor shows the conditions of a group. */
  readonly nested = input(false);

  protected readonly valueKinds = CONDITION_VALUE_KINDS;

  protected readonly conditionTypes = computed(() =>
    CONDITION_TYPES.map(type => ({
      id: type,
      name: this.transloco.translate(
        `finances.sec-rules.condition-types.${type}`
      ),
    }))
  );
  protected readonly operators = computed(() => {
    const options = {} as Record<
      LeafConditionType,
      { id: RuleOperator; name: string }[]
    >;
    for (const type of CONDITION_TYPES) {
      options[type] = CONDITION_OPERATORS[type].map(operator => ({
        id: operator,
        name: this.transloco.translate(
          `finances.sec-rules.operators.${type}_${operator}`
        ),
      }));
    }
    return options;
  });
  /** Shown once, below the outermost conditions. */
  protected readonly amountHint = computed(
    () => !this.nested() && hasAmount(this.conditions()().value())
  );

  protected hasValue(operator: RuleOperator): boolean {
    return needsValue(operator);
  }

  setType(index: number, type: LeafConditionType | null) {
    if (!type || this.conditions()().value()[index].type === type) {
      return;
    }
    this.conditions()().value.update(conditions =>
      conditions.map((condition, i) =>
        i === index ? newCondition(type) : condition
      )
    );
  }

  add() {
    this.conditions()().value.update(conditions => [
      ...conditions,
      newCondition(),
    ]);
  }

  /** Adds a group whose conditions are combined unlike the ones around it. */
  addGroup() {
    const match = this.match()().value() === 'OR' ? 'AND' : 'OR';
    this.conditions()().value.update(conditions => [
      ...conditions,
      newGroup(match),
    ]);
  }

  remove(index: number) {
    this.conditions()().value.update(conditions =>
      conditions.filter((_, i) => i !== index)
    );
  }
}
