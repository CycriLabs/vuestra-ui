import {
  applyEach,
  required,
  Schema,
  schema,
  validate,
} from '@angular/forms/signals';
import { format, parse } from '@vuestra/core/time';
import {
  RuleActionDto,
  RuleActionType,
  RuleConditionDto,
  RuleConditionType,
  RuleDto,
  RuleOperator,
  SaveRuleDto,
} from '@vuestra/finances/api';

/** Condition types of a single condition; COMPOUND conditions are groups. */
export type LeafConditionType = Exclude<RuleConditionType, 'COMPOUND'>;

/** How the value of a condition or action is entered. */
export type RuleValueKind =
  | 'text'
  | 'amount'
  | 'account'
  | 'category'
  | 'merchant'
  | 'tag'
  | 'kind'
  | 'excluded';

export type RuleMatch = 'AND' | 'OR';

export const CONDITION_OPERATORS: Record<LeafConditionType, RuleOperator[]> = {
  NAME: ['CONTAINS', 'EQUALS'],
  MERCHANT: ['EQUALS', 'IS_EMPTY'],
  ACCOUNT: ['EQUALS'],
  CATEGORY: ['EQUALS', 'IS_EMPTY'],
  AMOUNT: ['GREATER_THAN', 'LESS_THAN', 'EQUALS'],
};

export const CONDITION_VALUE_KINDS: Record<LeafConditionType, RuleValueKind> = {
  NAME: 'text',
  MERCHANT: 'merchant',
  ACCOUNT: 'account',
  CATEGORY: 'category',
  AMOUNT: 'amount',
};

export const ACTION_VALUE_KINDS: Record<RuleActionType, RuleValueKind> = {
  SET_CATEGORY: 'category',
  SET_MERCHANT: 'merchant',
  ADD_TAG: 'tag',
  SET_KIND: 'kind',
  SET_EXCLUDED: 'excluded',
};

/** Kinds rules can set; the kinds of transfers are only set by transfers. */
export const RULE_KINDS = ['STANDARD', 'ONE_TIME', 'FEE', 'INTEREST'] as const;

/**
 * A single condition, or a group (type COMPOUND, operator AND / OR) of
 * conditions that can be groups again.
 */
export interface ConditionModel {
  type: RuleConditionType;
  operator: RuleOperator;
  value: string;
  /** Conditions of a group; empty for a single condition. */
  conditions: ConditionModel[];
}

export interface ActionModel {
  type: RuleActionType;
  value: string;
}

export interface RuleModel {
  name: string;
  effectiveDate: Date | null;
  active: boolean;
  match: RuleMatch;
  conditions: ConditionModel[];
  actions: ActionModel[];
}

const DATE_FORMAT = 'yyyy-MM-dd';

export function newCondition(type: LeafConditionType = 'NAME'): ConditionModel {
  return {
    type,
    operator: CONDITION_OPERATORS[type][0],
    value: '',
    conditions: [],
  };
}

/** A group of two new conditions of which all or any have to match. */
export function newGroup(match: RuleMatch): ConditionModel {
  return {
    type: 'COMPOUND',
    operator: match,
    value: '',
    conditions: [newCondition(), newCondition()],
  };
}

export function newAction(type: RuleActionType = 'SET_CATEGORY'): ActionModel {
  return { type, value: type === 'SET_EXCLUDED' ? 'true' : '' };
}

/** Whether the operator compares against a value; IS_EMPTY does not. */
export function needsValue(operator: RuleOperator): boolean {
  return operator !== 'IS_EMPTY';
}

const AMOUNT_PATTERN = /^\d+([.,]\d{1,2})?$/;

/**
 * @param invalidAmountMessage message shown if an amount is not a number
 */
export function ruleSchema(invalidAmountMessage: () => string) {
  // Applied to the conditions of groups again, at any depth.
  const conditionSchema: Schema<ConditionModel> = schema(condition => {
    required(condition.value, {
      when: ({ valueOf }) =>
        valueOf(condition.type) !== 'COMPOUND' &&
        needsValue(valueOf(condition.operator)),
    });
    validate(condition.value, ({ value, valueOf }) =>
      valueOf(condition.type) === 'AMOUNT' &&
      value() &&
      !AMOUNT_PATTERN.test(value().trim())
        ? { kind: 'amount', message: invalidAmountMessage() }
        : undefined
    );
    applyEach(condition.conditions, conditionSchema);
  });
  return schema<RuleModel>(schemaPath => {
    required(schemaPath.name);
    applyEach(schemaPath.conditions, conditionSchema);
    applyEach(schemaPath.actions, action => required(action.value));
  });
}

function isEditableCondition(condition: RuleConditionDto): boolean {
  if (condition.type !== 'COMPOUND') {
    return !condition.conditions?.length;
  }
  return (
    (condition.operator === 'AND' || condition.operator === 'OR') &&
    isEditable(condition.conditions ?? [])
  );
}

/**
 * Whether the editor can show the conditions: single conditions and AND / OR
 * groups of them, nested at any depth. Only malformed conditions, e.g. a
 * single condition with nested conditions, can't be shown.
 */
export function isEditable(conditions: RuleConditionDto[]): boolean {
  return conditions.every(isEditableCondition);
}

function toConditionModel(condition: RuleConditionDto): ConditionModel {
  return {
    type: condition.type,
    operator: condition.operator,
    value: condition.value ?? '',
    conditions: (condition.conditions ?? []).map(toConditionModel),
  };
}

export function toRuleModel(rule?: RuleDto | null): RuleModel {
  if (!rule) {
    return {
      name: '',
      effectiveDate: null,
      active: true,
      match: 'AND',
      conditions: [newCondition()],
      actions: [newAction()],
    };
  }
  const [group] = rule.conditions;
  const grouped = rule.conditions.length === 1 && group.type === 'COMPOUND';
  const conditions = grouped ? (group.conditions ?? []) : rule.conditions;
  return {
    name: rule.name,
    effectiveDate: rule.effectiveDate
      ? parse(rule.effectiveDate, DATE_FORMAT, new Date())
      : null,
    active: rule.active,
    match: grouped && group.operator === 'OR' ? 'OR' : 'AND',
    conditions: isEditable(rule.conditions)
      ? conditions.map(toConditionModel)
      : [],
    actions: rule.actions.map(action => ({ ...action })),
  };
}

function toConditionDto(condition: ConditionModel): RuleConditionDto {
  if (condition.type === 'COMPOUND') {
    return {
      type: 'COMPOUND',
      operator: condition.operator,
      conditions: condition.conditions.map(toConditionDto),
    };
  }
  const value = condition.value.trim();
  return {
    type: condition.type,
    operator: condition.operator,
    value: !needsValue(condition.operator)
      ? null
      : condition.type === 'AMOUNT'
        ? value.replace(',', '.')
        : value,
  };
}

/**
 * Builds the payload. Several conditions matching any of them are sent as one
 * OR group; conditions that all have to match are sent as they are. Groups
 * within the conditions are sent as nested COMPOUND conditions.
 *
 * @param keepConditions conditions the editor could not show, kept unchanged
 */
export function toSaveRule(
  model: RuleModel,
  keepConditions?: RuleConditionDto[]
): SaveRuleDto {
  const conditions = model.conditions.map(toConditionDto);
  return {
    name: model.name.trim(),
    effectiveDate: model.effectiveDate
      ? format(model.effectiveDate, DATE_FORMAT)
      : null,
    active: model.active,
    conditions:
      keepConditions ??
      (model.match === 'OR' && conditions.length > 1
        ? [{ type: 'COMPOUND', operator: 'OR', conditions }]
        : conditions),
    actions: model.actions.map(action => ({
      type: action.type,
      value: action.value,
    })),
  };
}

export function toSaveRuleFromDto(
  rule: RuleDto,
  changes: Partial<SaveRuleDto>
): SaveRuleDto {
  return {
    name: rule.name,
    effectiveDate: rule.effectiveDate ?? null,
    active: rule.active,
    conditions: rule.conditions,
    actions: rule.actions,
    ...changes,
  };
}

/** A translation key with parameters describing a condition or action. */
export interface RuleText {
  key: string;
  params: Record<string, string>;
}

/** Resolves IDs of accounts, categories, merchants and tags to names. */
export type RuleLabelFn = (kind: RuleValueKind, value: string) => string;

export function describeCondition(
  condition: RuleConditionDto,
  label: RuleLabelFn
): RuleText {
  if (condition.type === 'COMPOUND') {
    return {
      key: 'group-' + condition.operator,
      params: { count: String(condition.conditions?.length ?? 0) },
    };
  }
  const kind = CONDITION_VALUE_KINDS[condition.type];
  return {
    key: `condition-texts.${condition.type}_${condition.operator}`,
    params: { value: label(kind, condition.value ?? '') },
  };
}

export function describeAction(
  action: RuleActionDto,
  label: RuleLabelFn
): RuleText {
  if (action.type === 'SET_EXCLUDED') {
    return {
      key: `action-texts.SET_EXCLUDED_${action.value}`,
      params: {},
    };
  }
  return {
    key: `action-texts.${action.type}`,
    params: { value: label(ACTION_VALUE_KINDS[action.type], action.value) },
  };
}
