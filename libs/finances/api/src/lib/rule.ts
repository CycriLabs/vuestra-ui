export const RuleResourceTypes = ['TRANSACTION'] as const;

export type RuleResourceType = (typeof RuleResourceTypes)[number];

export const RuleConditionTypes = [
  'NAME',
  'MERCHANT',
  'ACCOUNT',
  'CATEGORY',
  'AMOUNT',
  'COMPOUND',
] as const;

export type RuleConditionType = (typeof RuleConditionTypes)[number];

export const RuleOperators = [
  'CONTAINS',
  'EQUALS',
  'GREATER_THAN',
  'LESS_THAN',
  'IS_EMPTY',
  'AND',
  'OR',
] as const;

export type RuleOperator = (typeof RuleOperators)[number];

export const RuleActionTypes = [
  'SET_CATEGORY',
  'SET_MERCHANT',
  'ADD_TAG',
  'SET_EXCLUDED',
  'SET_KIND',
] as const;

export type RuleActionType = (typeof RuleActionTypes)[number];

export interface RuleConditionDto {
  type: RuleConditionType;
  operator: RuleOperator;
  value?: string | null;
  /** Nested conditions of a COMPOUND condition (operator AND / OR). */
  conditions?: RuleConditionDto[];
}

export interface RuleActionDto {
  type: RuleActionType;
  value: string;
}

export interface RuleDto {
  id: string;
  name: string;
  resourceType: RuleResourceType;
  effectiveDate?: string;
  active: boolean;
  conditions: RuleConditionDto[];
  actions: RuleActionDto[];
  creator: string;
  created: string;
  updated: string;
}

/** Used for both creating and (fully) replacing a rule. */
export interface SaveRuleDto {
  name: string;
  effectiveDate?: string | null;
  active?: boolean;
  conditions: RuleConditionDto[];
  actions: RuleActionDto[];
}

export interface ApplyRuleDto {
  dryRun: boolean;
}

export interface RuleApplicationResultDto {
  dryRun: boolean;
  matched: number;
  changed: number;
}
