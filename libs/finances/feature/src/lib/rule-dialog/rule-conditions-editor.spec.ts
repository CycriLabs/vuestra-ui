import { Component, input, model, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { form, FormValueControl } from '@angular/forms/signals';
import { RadioButton, RadioGroup } from '@eam-js/components/radio-group';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { RuleConditionsEditor } from './rule-conditions-editor';
import { ruleSchema, RuleModel, toRuleModel } from './rule-model';
import { RuleOptions } from './rule-options';

// The radio group and button import each other, which the JIT compiler of the
// tests can't resolve; the editor uses these stand-ins instead.
@Component({ selector: 'vx-radio-group', template: '<ng-content />' })
class RadioGroupStub implements FormValueControl<string | null> {
  readonly value = model<string | null>(null);
  readonly ariaLabelledby = input<string>();
  readonly orientation = input<string>();
}

@Component({ selector: 'vx-radio-button', template: '<ng-content />' })
class RadioButtonStub {
  readonly value = input<string>();
}

@Component({
  imports: [RuleConditionsEditor],
  template: `
    <rule-conditions-editor
      [conditions]="form.conditions"
      [match]="form.match"
    />
  `,
})
class TestHostComponent {
  readonly model = signal<RuleModel>(
    toRuleModel({
      id: 'rule-1',
      name: 'Groceries',
      resourceType: 'TRANSACTION',
      active: true,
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
                { type: 'NAME', operator: 'EQUALS', value: 'EDEKA' },
              ],
            },
          ],
        },
      ],
      actions: [{ type: 'SET_CATEGORY', value: 'category-1' }],
      creator: 'alice',
      created: '2026-10-01T00:00:00',
      updated: '2026-10-01T00:00:00',
    })
  );
  readonly form = form(
    this.model,
    ruleSchema(() => 'invalid amount')
  );
}

describe('RuleConditionsEditor', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let element: HTMLElement;

  const editors = () =>
    Array.from(element.querySelectorAll('rule-conditions-editor'));
  const buttons = (label: string, parent: Element = element) =>
    Array.from(parent.querySelectorAll('button')).filter(
      button =>
        button.textContent?.trim().endsWith(label) ||
        button.getAttribute('aria-label') === label
    );
  const click = async (button: HTMLButtonElement) => {
    button.click();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              formErrors: { required: 'This field is required' },
              finances: {
                'sec-rules': {
                  'add-condition': 'Add condition',
                  'add-group': 'Add group',
                  'remove-condition': 'Remove condition',
                  'remove-group': 'Remove group',
                  'amount-hint': 'Amount hint',
                },
              },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        {
          provide: RuleOptions,
          useValue: {
            accounts: signal([]),
            categories: signal([]),
            merchants: signal([]),
            tags: signal([]),
            label: (_: string, value: string) => value,
          },
        },
      ],
    });
    TestBed.overrideComponent(RuleConditionsEditor, {
      remove: { imports: [RadioGroup, RadioButton] },
      add: { imports: [RadioGroupStub, RadioButtonStub] },
    });
    fixture = TestBed.createComponent(TestHostComponent);
    element = fixture.nativeElement;
    document.body.appendChild(element);
    await fixture.whenStable();
  });

  afterEach(async () => {
    // Let the selects' pending focus timers run before they are destroyed.
    await new Promise(resolve => setTimeout(resolve, 10));
    element.remove();
  });

  it('edits nested groups with nested editors', () => {
    expect(editors()).toHaveLength(3);
    expect(buttons('Remove group')).toHaveLength(2);
    expect(buttons('Remove condition')).toHaveLength(4);
    expect(element.textContent?.match(/Amount hint/g)).toHaveLength(1);
  });

  it('adds groups that combine their conditions unlike the outer ones', async () => {
    const [, outer, inner] = editors();

    await click(buttons('Add group', inner)[0]);
    // The outer editor's own button follows the ones of its nested editors.
    const outerAdd = buttons('Add group', outer);
    await click(outerAdd[outerAdd.length - 1]);

    const [group] = fixture.componentInstance.model().conditions.slice(1);
    expect(group.operator).toBe('OR');
    expect(group.conditions.map(condition => condition.operator)).toEqual([
      'IS_EMPTY',
      'AND',
      'AND',
    ]);
    expect(group.conditions[1].conditions.at(-1)).toEqual(
      expect.objectContaining({ type: 'COMPOUND', operator: 'OR' })
    );
    expect(editors()).toHaveLength(5);
  });

  it('adds and removes conditions within a group', async () => {
    const inner = editors()[2];

    await click(buttons('Add condition', inner)[0]);
    expect(
      fixture.componentInstance.model().conditions[1].conditions[1].conditions
    ).toHaveLength(3);

    await click(buttons('Remove group', editors()[1])[0]);
    expect(fixture.componentInstance.model().conditions[1].conditions).toEqual([
      expect.objectContaining({ type: 'CATEGORY' }),
    ]);
    expect(editors()).toHaveLength(2);
    expect(element.textContent).not.toContain('Amount hint');
  });

  it('explains why a value is invalid', async () => {
    const form = fixture.componentInstance.form;
    const name = form.conditions[0].value;
    const amount = form.conditions[1].conditions[1].conditions[0].value;
    const errors = () =>
      Array.from(element.querySelectorAll('vx-error')).map(error =>
        error.textContent?.trim()
      );

    name().value.set('');
    amount().value.set('abc');
    await fixture.whenStable();
    expect(errors()).toEqual([]);

    name().markAsTouched();
    amount().markAsTouched();
    await fixture.whenStable();
    expect(errors()).toEqual(['This field is required', 'invalid amount']);
  });
});
