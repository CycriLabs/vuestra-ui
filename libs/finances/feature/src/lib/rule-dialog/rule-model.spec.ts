import { Injector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { RuleConditionDto, RuleDto } from '@vuestra/finances/api';
import {
  ConditionModel,
  isEditable,
  newGroup,
  ruleSchema,
  toRuleModel,
  toSaveRule,
} from './rule-model';

function leaf(condition: Omit<ConditionModel, 'conditions'>): ConditionModel {
  return { ...condition, conditions: [] };
}

function rule(overrides: Partial<RuleDto>): RuleDto {
  return {
    id: 'rule-1',
    name: 'Groceries',
    resourceType: 'TRANSACTION',
    active: true,
    conditions: [],
    actions: [{ type: 'SET_CATEGORY', value: 'category-1' }],
    creator: 'alice',
    created: '2026-10-01T00:00:00',
    updated: '2026-10-01T00:00:00',
    ...overrides,
  };
}

describe('rule model', () => {
  it('sends conditions that all have to match as they are', () => {
    const model = toRuleModel();
    model.name = ' Groceries ';
    model.conditions = [
      leaf({ type: 'NAME', operator: 'CONTAINS', value: ' REWE ' }),
      leaf({ type: 'AMOUNT', operator: 'GREATER_THAN', value: '12,50' }),
      leaf({ type: 'MERCHANT', operator: 'IS_EMPTY', value: 'ignored' }),
    ];

    expect(toSaveRule(model)).toEqual({
      name: 'Groceries',
      effectiveDate: null,
      active: true,
      conditions: [
        { type: 'NAME', operator: 'CONTAINS', value: 'REWE' },
        { type: 'AMOUNT', operator: 'GREATER_THAN', value: '12.50' },
        { type: 'MERCHANT', operator: 'IS_EMPTY', value: null },
      ],
      actions: [{ type: 'SET_CATEGORY', value: '' }],
    });
  });

  it('groups conditions of which any has to match', () => {
    const model = toRuleModel();
    model.match = 'OR';
    model.conditions = [
      leaf({ type: 'NAME', operator: 'CONTAINS', value: 'REWE' }),
      leaf({ type: 'NAME', operator: 'CONTAINS', value: 'EDEKA' }),
    ];

    expect(toSaveRule(model).conditions).toEqual([
      {
        type: 'COMPOUND',
        operator: 'OR',
        conditions: [
          { type: 'NAME', operator: 'CONTAINS', value: 'REWE' },
          { type: 'NAME', operator: 'CONTAINS', value: 'EDEKA' },
        ],
      },
    ]);
  });

  it('reads a group of conditions back into the editor', () => {
    const model = toRuleModel(
      rule({
        effectiveDate: '2026-01-15',
        conditions: [
          {
            type: 'COMPOUND',
            operator: 'OR',
            conditions: [
              { type: 'NAME', operator: 'CONTAINS', value: 'REWE' },
              { type: 'CATEGORY', operator: 'IS_EMPTY' },
            ],
          },
        ],
      })
    );

    expect(model.match).toBe('OR');
    expect(model.effectiveDate).toEqual(new Date(2026, 0, 15));
    expect(model.conditions).toEqual([
      leaf({ type: 'NAME', operator: 'CONTAINS', value: 'REWE' }),
      leaf({ type: 'CATEGORY', operator: 'IS_EMPTY', value: '' }),
    ]);
  });

  it('saves plain conditions and a single group of them unchanged', () => {
    const plain: RuleConditionDto[] = [
      { type: 'NAME', operator: 'CONTAINS', value: 'REWE' },
      { type: 'CATEGORY', operator: 'IS_EMPTY', value: null },
    ];
    const group: RuleConditionDto[] = [
      { type: 'COMPOUND', operator: 'OR', conditions: plain },
    ];

    expect(
      toSaveRule(toRuleModel(rule({ conditions: plain }))).conditions
    ).toEqual(plain);
    expect(
      toSaveRule(toRuleModel(rule({ conditions: group }))).conditions
    ).toEqual(group);
  });

  it('reads nested groups of conditions into the editor', () => {
    const model = toRuleModel(
      rule({
        conditions: [
          { type: 'NAME', operator: 'CONTAINS', value: 'REWE' },
          {
            type: 'COMPOUND',
            operator: 'OR',
            conditions: [
              { type: 'CATEGORY', operator: 'IS_EMPTY' },
              {
                type: 'COMPOUND',
                operator: 'AND',
                conditions: [
                  { type: 'AMOUNT', operator: 'GREATER_THAN', value: '10' },
                ],
              },
            ],
          },
        ],
      })
    );

    expect(model.match).toBe('AND');
    expect(model.conditions).toEqual([
      leaf({ type: 'NAME', operator: 'CONTAINS', value: 'REWE' }),
      {
        type: 'COMPOUND',
        operator: 'OR',
        value: '',
        conditions: [
          leaf({ type: 'CATEGORY', operator: 'IS_EMPTY', value: '' }),
          {
            type: 'COMPOUND',
            operator: 'AND',
            value: '',
            conditions: [
              leaf({ type: 'AMOUNT', operator: 'GREATER_THAN', value: '10' }),
            ],
          },
        ],
      },
    ]);
  });

  it('saves nested groups of conditions as they were read', () => {
    const nested: RuleConditionDto[] = [
      {
        type: 'COMPOUND',
        operator: 'OR',
        conditions: [
          { type: 'NAME', operator: 'CONTAINS', value: 'REWE' },
          {
            type: 'COMPOUND',
            operator: 'AND',
            conditions: [
              { type: 'MERCHANT', operator: 'IS_EMPTY', value: null },
              {
                type: 'COMPOUND',
                operator: 'OR',
                conditions: [
                  { type: 'AMOUNT', operator: 'LESS_THAN', value: '5' },
                  { type: 'ACCOUNT', operator: 'EQUALS', value: 'account-1' },
                ],
              },
            ],
          },
        ],
      },
    ];
    const mixed: RuleConditionDto[] = [
      { type: 'NAME', operator: 'EQUALS', value: 'Rent' },
      ...nested,
    ];

    expect(
      toSaveRule(toRuleModel(rule({ conditions: nested }))).conditions
    ).toEqual(nested);
    expect(
      toSaveRule(toRuleModel(rule({ conditions: mixed }))).conditions
    ).toEqual(mixed);
  });

  it('saves groups added in the editor as nested conditions', () => {
    const model = toRuleModel();
    model.match = 'OR';
    model.conditions = [
      leaf({ type: 'NAME', operator: 'CONTAINS', value: 'REWE' }),
      {
        ...newGroup('AND'),
        conditions: [
          leaf({ type: 'AMOUNT', operator: 'GREATER_THAN', value: '1,5' }),
          leaf({ type: 'CATEGORY', operator: 'IS_EMPTY', value: '' }),
        ],
      },
    ];

    expect(toSaveRule(model).conditions).toEqual([
      {
        type: 'COMPOUND',
        operator: 'OR',
        conditions: [
          { type: 'NAME', operator: 'CONTAINS', value: 'REWE' },
          {
            type: 'COMPOUND',
            operator: 'AND',
            conditions: [
              { type: 'AMOUNT', operator: 'GREATER_THAN', value: '1.5' },
              { type: 'CATEGORY', operator: 'IS_EMPTY', value: null },
            ],
          },
        ],
      },
    ]);
  });

  it('validates the conditions of nested groups', () => {
    const model = toRuleModel();
    model.name = 'Groceries';
    model.actions = [{ type: 'SET_CATEGORY', value: 'category-1' }];
    model.conditions = [
      leaf({ type: 'NAME', operator: 'CONTAINS', value: 'REWE' }),
      {
        ...newGroup('OR'),
        conditions: [
          leaf({ type: 'CATEGORY', operator: 'IS_EMPTY', value: '' }),
          { ...newGroup('AND'), conditions: [leaf(amount('x'))] },
        ],
      },
    ];
    const ruleForm = form(
      signal(model),
      ruleSchema(() => 'invalid amount'),
      {
        injector: TestBed.inject(Injector),
      }
    );
    const amountField = ruleForm.conditions[1].conditions[1].conditions[0];

    expect(ruleForm.conditions[1]().valid()).toBe(false);
    expect(amountField.value().errors()).toEqual([
      expect.objectContaining({ kind: 'amount', message: 'invalid amount' }),
    ]);

    amountField.value().value.set('');
    expect(amountField.value().errors()).toEqual([
      expect.objectContaining({ kind: 'required' }),
    ]);

    amountField.value().value.set('12.50');
    expect(ruleForm().valid()).toBe(true);
  });

  it('edits nested groups and keeps malformed conditions unchanged', () => {
    const name: RuleConditionDto = {
      type: 'NAME',
      operator: 'EQUALS',
      value: 'x',
    };
    const group: RuleConditionDto = {
      type: 'COMPOUND',
      operator: 'AND',
      conditions: [name],
    };

    expect(isEditable([name, name])).toBe(true);
    expect(isEditable([group])).toBe(true);
    expect(isEditable([name, group])).toBe(true);
    expect(
      isEditable([{ type: 'COMPOUND', operator: 'OR', conditions: [group] }])
    ).toBe(true);
    expect(isEditable([{ ...name, conditions: [name] }])).toBe(false);
    expect(
      isEditable([
        {
          type: 'COMPOUND',
          operator: 'OR',
          conditions: [{ type: 'COMPOUND', operator: 'EQUALS' }],
        },
      ])
    ).toBe(false);
  });
});

function amount(value: string): Omit<ConditionModel, 'conditions'> {
  return { type: 'AMOUNT', operator: 'GREATER_THAN', value };
}
