import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  form,
  FormField,
  FormRoot,
  minLength,
  required,
} from '@angular/forms/signals';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { Input } from '../input/input';
import { Select } from '../select/select';
import { focusFirstInvalidField } from './focus-first-invalid-field';
import { FormFieldImports } from './public_api';

@Component({
  selector: 'test-host-component',
  imports: [FormField, FormRoot, FormFieldImports, Input, Select],
  template: `
    <form [formRoot]="form">
      <eamx-form-field id="type-field">
        <label eamxLabel for="type">Type</label>
        <eamx-select id="type" [formField]="form.type" [items]="types" />
      </eamx-form-field>

      <eamx-form-field id="title-field">
        <label eamxLabel for="title">Title</label>
        <input eamxInput id="title" [formField]="form.title" />
        <eamx-hint>Hint</eamx-hint>
        <eamx-error>Error</eamx-error>
      </eamx-form-field>

      <eamx-form-field id="code-field">
        <label eamxLabel for="code">Code</label>
        <input eamxInput id="code" [formField]="form.code" />
      </eamx-form-field>

      <button type="submit">Submit</button>
    </form>
  `,
})
class TestHostComponent {
  readonly types = ['A', 'B'];
  // Declared in reverse DOM order to verify focus follows the DOM.
  readonly model = signal({ title: '', type: null as string | null, code: '' });
  readonly submitted = signal(false);
  readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.title);
      required(schemaPath.type);
      required(schemaPath.code, { message: 'Code is missing' });
      minLength(schemaPath.code, 3);
    },
    {
      submission: {
        action: async () => {
          this.submitted.set(true);
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );
}

describe('UIFormField with signal forms', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let element: HTMLElement;

  const query = <T extends Element = HTMLElement>(selector: string) =>
    element.querySelector(selector) as T;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              formErrors: {
                required: 'Required',
                minLength: 'At least {{minLength}} characters',
              },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
    });
    fixture = TestBed.createComponent(TestHostComponent);
    element = fixture.nativeElement;
    document.body.appendChild(element);
    await fixture.whenStable();
  });

  afterEach(async () => {
    // Let the select's pending focus timers run before it is destroyed.
    await new Promise(resolve => setTimeout(resolve, 10));
    element.remove();
  });

  it('does not show errors for untouched fields', () => {
    expect(query('#title-field').hasAttribute('data-invalid')).toBe(false);
    expect(query('#title').hasAttribute('aria-invalid')).toBe(false);
    expect(query('eamx-hint')).not.toBeNull();
    expect(query('eamx-error')).toBeNull();
  });

  it('marks a field invalid once it was touched', async () => {
    query('#title').dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(query('#title-field').hasAttribute('data-invalid')).toBe(true);
    expect(query('#title').getAttribute('aria-invalid')).toBe('true');
    expect(query('eamx-error')).not.toBeNull();
    expect(query('eamx-hint')).toBeNull();
    expect(query('#type-field').hasAttribute('data-invalid')).toBe(false);
  });

  it('marks all fields invalid and focuses the first one on submit', async () => {
    query<HTMLButtonElement>('button[type="submit"]').click();
    await fixture.whenStable();

    expect(fixture.componentInstance.submitted()).toBe(false);
    expect(query('#title-field').hasAttribute('data-invalid')).toBe(true);
    expect(query('#type-field').hasAttribute('data-invalid')).toBe(true);
    expect(query('[ngCombobox]').getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(query('[ngCombobox]'));
  });

  it('removes the error state once the field becomes valid', async () => {
    query<HTMLButtonElement>('button[type="submit"]').click();
    await fixture.whenStable();

    fixture.componentInstance.model.update(m => ({ ...m, title: 'Title' }));
    await fixture.whenStable();

    expect(query('#title-field').hasAttribute('data-invalid')).toBe(false);
    expect(query('#title').hasAttribute('aria-invalid')).toBe(false);
  });

  it('shows a projected eamx-error instead of the generic message', async () => {
    query('#title').dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(query('#title-field eamx-error').textContent?.trim()).toBe('Error');
  });

  it('shows a generic translated message without a projected eamx-error', async () => {
    query<HTMLButtonElement>('button[type="submit"]').click();
    await fixture.whenStable();

    expect(query('#type-field eamx-error').textContent?.trim()).toBe(
      'Required'
    );
  });

  it('prefers the message of the validation error', async () => {
    query('#code').dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(query('#code-field eamx-error').textContent?.trim()).toBe(
      'Code is missing'
    );
  });

  it('interpolates the error params into the generic message', async () => {
    fixture.componentInstance.model.update(m => ({ ...m, code: 'ab' }));
    query('#code').dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(query('#code-field eamx-error').textContent?.trim()).toBe(
      'At least 3 characters'
    );
  });
});
