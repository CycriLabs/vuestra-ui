import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '../form-field/public_api';
import { Checkbox } from './checkbox';

@Component({
  selector: 'vx-test-host',
  imports: [Checkbox, FormField, FormFieldImports, FormRoot],
  template: `
    <form [formRoot]="form">
      <vx-form-field id="terms-field">
        <div class="flex items-center gap-2">
          <vx-checkbox id="terms" [formField]="form.terms" />
          <label for="terms" vxLabel>Accept the terms</label>
        </div>
        <vx-hint>Hint</vx-hint>
      </vx-form-field>
      <button type="submit">Submit</button>
    </form>
  `,
})
class TestHostComponent {
  readonly model = signal({ terms: false });
  readonly form = form(
    this.model,
    path => required(path.terms, { message: 'Please accept' }),
    {
      submission: {
        action: async () => undefined,
        onInvalid: focusFirstInvalidField,
      },
    }
  );
}

describe('Checkbox in a form field', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let element: HTMLElement;

  const query = <T extends Element = HTMLElement>(selector: string) =>
    element.querySelector(selector) as T;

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

  it('is required but not invalid while untouched', () => {
    expect(query('#terms-field').hasAttribute('data-required')).toBe(true);
    expect(query('#terms').hasAttribute('aria-invalid')).toBe(false);
    expect(query('vx-error')).toBeNull();
  });

  it('marks the field touched on blur and shows the error', async () => {
    query('#terms').dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(fixture.componentInstance.form.terms().touched()).toBe(true);
    expect(query('#terms-field').hasAttribute('data-invalid')).toBe(true);
    expect(query('#terms').getAttribute('aria-invalid')).toBe('true');
    expect(query('vx-error').textContent?.trim()).toBe('Please accept');
  });

  it('focuses the checkbox on an invalid submit', async () => {
    query<HTMLButtonElement>('button[type="submit"]').click();
    await fixture.whenStable();

    expect(document.activeElement).toBe(query('#terms'));
  });

  it('clears the error once checked', async () => {
    query('#terms').dispatchEvent(new Event('blur'));
    query<HTMLInputElement>('#terms').click();
    await fixture.whenStable();

    expect(query('#terms').hasAttribute('aria-invalid')).toBe(false);
    expect(query('vx-hint')).not.toBeNull();
  });
});
