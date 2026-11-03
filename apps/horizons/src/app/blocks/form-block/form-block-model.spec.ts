import { Injector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { startOfDay } from '@eam-js/components/date-picker';
import {
  formBlockSchema,
  FormBlockModel,
  initialFormBlockModel,
} from './form-block-model';

function createForm(patch: Partial<FormBlockModel> = {}) {
  const state = { disabled: signal(false), readonly: signal(false) };
  const model = signal({ ...initialFormBlockModel(), ...patch });
  const field = form(model, formBlockSchema(state), {
    injector: TestBed.inject(Injector),
  });
  return { field, state };
}

const kinds = (errors: { kind: string }[]) => errors.map(error => error.kind);

describe('formBlockSchema', () => {
  it('requires a non-empty languages list', () => {
    const { field } = createForm();
    expect(kinds(field.languages().errors())).toEqual(['required']);
  });

  it('allows at most 3 languages', () => {
    const { field } = createForm({ languages: ['de', 'en', 'es', 'fr'] });
    expect(kinds(field.languages().errors())).toEqual(['maxLength']);
  });

  it('requires at least one skill', () => {
    const { field } = createForm();
    expect(kinds(field.skills().errors())).toEqual(['minLength']);
  });

  it('reports a confirmation that does not match the password', () => {
    const { field } = createForm({
      password: 'secret123',
      confirmPassword: 'secret124',
    });
    expect(kinds(field.confirmPassword().errors())).toEqual(['mismatch']);

    field.confirmPassword().value.set('secret123');
    expect(field.confirmPassword().errors()).toEqual([]);
  });

  it('requires the phone only when contact by phone is wanted', () => {
    const { field } = createForm({ contact: 'email' });
    expect(field.phone().errors()).toEqual([]);

    field.contact().value.set('phone');
    expect(kinds(field.phone().errors())).toEqual(['required']);
  });

  it('rejects a start date in the past', () => {
    const { field } = createForm({ startDate: new Date(2000, 0, 1) });
    expect(kinds(field.startDate().errors())).toEqual(['minDate']);
  });

  it('rejects a follow-up before the start date', () => {
    const { field } = createForm({
      startDate: new Date(2100, 0, 10),
      followUp: new Date(2100, 0, 9),
    });
    expect(kinds(field.followUp().errors())).toEqual(['beforeStart']);
  });

  it('limits the start date and the vacation to the next year', () => {
    const { field } = createForm({
      vacation: { start: new Date(2000, 0, 1), end: new Date(2100, 0, 1) },
    });
    expect(field.startDate().min?.()).toEqual(startOfDay(new Date()));
    expect(kinds(field.vacation().errors())).toEqual(['minDate', 'maxDate']);
  });

  it('rejects a vacation without an end', () => {
    const { field } = createForm({
      vacation: { start: new Date(2100, 0, 1), end: null },
    });
    expect(kinds(field.vacation().errors())).toEqual(['incomplete']);
  });

  it('disables and makes the whole form read-only', () => {
    const { field, state } = createForm();
    state.disabled.set(true);
    expect(field.name().disabled()).toBe(true);

    state.disabled.set(false);
    state.readonly.set(true);
    expect(field.terms().readonly()).toBe(true);
  });
});
