import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { provideL10n } from '@vuestra/core/l10n';
import { PropertyDefinitionModel } from '@vuestra/properties/api';
import { propertiesI18n } from '../testing/properties-i18n';
import { PropertyDefinitionForm } from './property-definition-form';

function model(
  overrides: Partial<PropertyDefinitionModel>
): PropertyDefinitionModel {
  return {
    name: '',
    description: '',
    type: 'TEXT',
    required: false,
    placeholder: '',
    defaultValue: null,
    min: null,
    max: null,
    step: null,
    unit: '',
    maxLength: null,
    rows: null,
    options: [],
    ...overrides,
  };
}

@Component({
  imports: [PropertyDefinitionForm],
  template: `<property-definition-form
    [field]="form"
    [types]="['CHECKBOX', 'NUMBER', 'SELECT']"
  />`,
})
class Host {
  readonly model = signal(model({}));
  readonly form = form(this.model);
}

describe('PropertyDefinitionForm', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [Host, propertiesI18n()],
      providers: [provideL10n({ langToLocaleMapping: { en: 'en-US' } })],
    });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    await fixture.whenStable();
  });

  const text = () => (fixture.nativeElement as HTMLElement).textContent ?? '';

  it('shows the settings of numbers', async () => {
    host.model.set(model({ type: 'NUMBER' }));
    await fixture.whenStable();

    expect(text()).toContain('Minimum');
    expect(text()).toContain('Unit');
    expect(text()).not.toContain('Add option');
  });

  it('edits the options of selections', async () => {
    host.model.set(
      model({ type: 'SELECT', options: [{ value: 'quiet', label: 'Quiet' }] })
    );
    await fixture.whenStable();

    fixture.nativeElement.querySelector('[data-test="add-option"]').click();
    await fixture.whenStable();
    const labels = fixture.nativeElement.querySelectorAll(
      '[data-test="property-option"] input'
    );
    labels[1].value = 'Team';
    labels[1].dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(
      host.model().options.map(({ value, label }) => ({ value, label }))
    ).toEqual([
      { value: 'quiet', label: 'Quiet' },
      { value: null, label: 'Team' },
    ]);
  });

  it('resets the default value when the type changes', async () => {
    host.model.set(model({ type: 'SELECT', defaultValue: 'quiet' }));
    await fixture.whenStable();

    host.model.update(value => ({ ...value, type: 'CHECKBOX' }));
    await fixture.whenStable();

    expect(host.model().defaultValue).toBe(false);
  });
});
