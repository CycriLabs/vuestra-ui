import { RuleConditionDto, RuleDto } from '@eam-js/finances/api';
import { isEditable, toRuleModel, toSaveRule } from './rule-model';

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
      { type: 'NAME', operator: 'CONTAINS', value: ' REWE ' },
      { type: 'AMOUNT', operator: 'GREATER_THAN', value: '12,50' },
      { type: 'MERCHANT', operator: 'IS_EMPTY', value: 'ignored' },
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
      { type: 'NAME', operator: 'CONTAINS', value: 'REWE' },
      { type: 'NAME', operator: 'CONTAINS', value: 'EDEKA' },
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
      { type: 'NAME', operator: 'CONTAINS', value: 'REWE' },
      { type: 'CATEGORY', operator: 'IS_EMPTY', value: '' },
    ]);
  });

  it('only edits plain conditions or a single group of them', () => {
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
    expect(isEditable([name, group])).toBe(false);
    expect(
      isEditable([{ type: 'COMPOUND', operator: 'OR', conditions: [group] }])
    ).toBe(false);
  });
});
