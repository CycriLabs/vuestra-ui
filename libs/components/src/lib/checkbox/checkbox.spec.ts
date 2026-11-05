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
  readonly readonlyState = signal(false);
  readonly model = signal({ terms: false });
  readonly form = form(
    this.model,
    path => {
      required(path.terms, { message: 'Please accept' });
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

  it('cannot be changed while read-only', async () => {
    fixture.componentInstance.readonlyState.set(true);
    await fixture.whenStable();
    const input = query<HTMLInputElement>('#terms');

    expect(input.getAttribute('aria-readonly')).toBe('true');
    expect(input.disabled).toBe(false);

    input.click();
    await fixture.whenStable();

    expect(input.checked).toBe(false);
    expect(fixture.componentInstance.model().terms).toBe(false);
  });
});

describe('Checkbox indicator', () => {
  let fixture: ComponentFixture<Checkbox>;
  let element: HTMLElement;

  const path = () => element.querySelector('svg path')?.getAttribute('d');

  beforeEach(async () => {
    fixture = TestBed.createComponent(Checkbox);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('renders the themed control instead of the native one', () => {
    expect(element.classList).toContain('vx-checkbox');
    expect(element.querySelector('input')?.classList).toContain(
      'appearance-none'
    );
    expect(element.querySelector('svg')).toBeNull();
  });

  it('shows the check when checked', async () => {
    element.querySelector('input')?.click();
    await fixture.whenStable();

    expect(path()).toBe('m3.5 8.5 3 3 6-6');
    expect(element.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
      'true'
    );
  });

  it('shows the dash when indeterminate, even if checked', async () => {
    fixture.componentRef.setInput('checked', true);
    fixture.componentRef.setInput('indeterminate', true);
    await fixture.whenStable();

    expect(path()).toBe('M4 8h8');
  });
});
