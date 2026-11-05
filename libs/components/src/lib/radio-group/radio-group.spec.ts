import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  form,
  FormField,
  FormRoot,
  readonly,
  required,
} from '@angular/forms/signals';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '../form-field/public_api';
import { RadioGroupImports } from './public_api';

@Component({
  selector: 'vx-test-host',
  imports: [FormField, FormFieldImports, FormRoot, RadioGroupImports],
  template: `
    <form [formRoot]="form">
      <vx-form-field id="season-field">
        <span id="season-label" vxLabel>Season</span>
        <vx-radio-group ariaLabelledby="season-label" [formField]="form.season">
          <vx-radio-button value="summer">Summer</vx-radio-button>
          <vx-radio-button value="winter">Winter</vx-radio-button>
        </vx-radio-group>
      </vx-form-field>
      <button type="submit">Submit</button>
      <button id="outside" type="button">Outside</button>
    </form>
  `,
})
class TestHostComponent {
  readonly readonlyState = signal(false);
  readonly model = signal({ season: null as string | null });
  readonly form = form(
    this.model,
    path => {
      required(path.season, { message: 'Please pick one' });
      readonly(path, () => this.readonlyState());
    },
    {
      submission: {
        action: async () => undefined,
        onInvalid: focusFirstInvalidField,
      },
    }
  );
}

describe('RadioGroup in a form field', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let element: HTMLElement;

  const query = <T extends Element = HTMLElement>(selector: string) =>
    element.querySelector(selector) as T;
  const radios = () =>
    Array.from(element.querySelectorAll<HTMLInputElement>('input[type=radio]'));

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {} } })],
    });
    fixture = TestBed.createComponent(TestHostComponent);
    element = fixture.nativeElement;
    document.body.appendChild(element);
    await fixture.whenStable();
  });

  afterEach(() => element.remove());

  it('announces the group as required', () => {
    expect(query('#season-field').hasAttribute('data-required')).toBe(true);
    expect(query('[role=radiogroup]').getAttribute('aria-required')).toBe(
      'true'
    );
    expect(query('[role=radiogroup]').hasAttribute('aria-invalid')).toBe(false);
  });

  it('stays untouched while focus moves between the options', async () => {
    radios()[0].dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, relatedTarget: radios()[1] })
    );
    await fixture.whenStable();

    expect(fixture.componentInstance.form.season().touched()).toBe(false);
  });

  it('marks the field touched when focus leaves the group', async () => {
    radios()[1].dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: query('#outside'),
      })
    );
    await fixture.whenStable();

    expect(fixture.componentInstance.form.season().touched()).toBe(true);
    expect(query('[role=radiogroup]').getAttribute('aria-invalid')).toBe(
      'true'
    );
    expect(radios()[0].classList).toContain('border-destructive');
    expect(query('vx-error').textContent?.trim()).toBe('Please pick one');
  });

  it('focuses the first option on an invalid submit', async () => {
    query<HTMLButtonElement>('button[type="submit"]').click();
    await fixture.whenStable();

    expect(document.activeElement).toBe(radios()[0]);
  });

  it('focuses the checked option', async () => {
    radios()[1].click();
    await fixture.whenStable();
    query<HTMLElement>('#outside').focus();

    const group = fixture.componentInstance.form
      .season()
      .formFieldBindings()[0];
    group.focus();

    expect(document.activeElement).toBe(radios()[1]);
  });

  it('keeps the selection while read-only', async () => {
    fixture.componentInstance.model.set({ season: 'summer' });
    fixture.componentInstance.readonlyState.set(true);
    await fixture.whenStable();

    expect(query('[role=radiogroup]').getAttribute('aria-readonly')).toBe(
      'true'
    );
    expect(radios()[1].disabled).toBe(false);

    radios()[1].click();
    await fixture.whenStable();

    expect(fixture.componentInstance.model().season).toBe('summer');
    expect(radios()[0].checked).toBe(true);
    expect(radios()[1].checked).toBe(false);
  });
});
