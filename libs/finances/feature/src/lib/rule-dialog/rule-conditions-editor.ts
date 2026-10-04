import { Component, computed, inject, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { RadioButton, RadioGroup } from '@eam-js/components/radio-group';
import { Select } from '@eam-js/components/select';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import { RuleOperator } from '@eam-js/finances/api';
import {
  CONDITION_OPERATORS,
  CONDITION_VALUE_KINDS,
  ConditionModel,
  LeafConditionType,
  needsValue,
  newCondition,
  RuleMatch,
} from './rule-model';
import { RuleValueField } from './rule-value-field';

const CONDITION_TYPES = Object.keys(CONDITION_OPERATORS) as LeafConditionType[];

/** Conditions of a rule and whether all or any of them have to match. */
@Component({
  selector: 'rule-conditions-editor',
  imports: [
    FormField,
    Button,
    Icon,
    RadioButton,
    RadioGroup,
    Select,
    TranslocoDirective,
    RuleValueField,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-rules'">
      @if (conditions()().value().length > 1) {
        <span class="sr-only" id="rule-match">{{ t('match') }}</span>
        <eamx-radio-group
          ariaLabelledby="rule-match"
          orientation="horizontal"
          [formField]="match()"
        >
          <eamx-radio-button value="AND">{{
            t('match-AND')
          }}</eamx-radio-button>
          <eamx-radio-button value="OR">{{ t('match-OR') }}</eamx-radio-button>
        </eamx-radio-group>
      }

      @for (condition of conditions(); track condition) {
        <div class="grid grid-cols-[9rem_10rem_1fr_auto] items-start gap-2">
          <eamx-select
            bindLabel="name"
            bindValue="id"
            [ariaLabel]="t('condition-type')"
            [clearable]="false"
            [items]="conditionTypes()"
            [searchable]="false"
            [value]="condition.type().value()"
            (valueChange)="setType($index, $event)"
          />
          <eamx-select
            bindLabel="name"
            bindValue="id"
            [ariaLabel]="t('operator')"
            [clearable]="false"
            [formField]="condition.operator"
            [items]="operators()[condition.type().value()]"
            [searchable]="false"
          />
          @if (hasValue(condition.operator().value())) {
            <rule-value-field
              [ariaLabel]="t('value')"
              [field]="condition.value"
              [kind]="valueKinds[condition.type().value()]"
            />
          } @else {
            <span></span>
          }
          <button
            eamx-button
            size="icon"
            type="button"
            variant="none"
            [attr.aria-label]="t('remove-condition')"
            [disabled]="conditions()().value().length === 1"
            (click)="remove($index)"
          >
            <eamx-icon>close</eamx-icon>
          </button>
        </div>
      }
      @if (amountHint()) {
        <span class="eamx-text-muted-xs">{{ t('amount-hint') }}</span>
      }

      <button
        class="self-start"
        eamx-button
        size="sm"
        type="button"
        variant="outline"
        (click)="add()"
      >
        <eamx-icon>add</eamx-icon>
        {{ t('add-condition') }}
      </button>
    </ng-container>
  `,
  host: { class: 'flex flex-col gap-2' },
})
export class RuleConditionsEditor {
  private readonly transloco = inject(TranslocoService);

  readonly conditions = input.required<FieldTree<ConditionModel[]>>();
  readonly match = input.required<FieldTree<RuleMatch>>();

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
  protected readonly amountHint = computed(() =>
    this.conditions()()
      .value()
      .some(condition => condition.type === 'AMOUNT')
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

  remove(index: number) {
    this.conditions()().value.update(conditions =>
      conditions.filter((_, i) => i !== index)
    );
  }
}
