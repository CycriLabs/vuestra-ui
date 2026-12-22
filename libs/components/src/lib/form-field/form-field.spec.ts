import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  form,
  FormField,
  FormRoot,
  minLength,
  required,
} from '@angular/forms/signals';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { Input } from '../input/input';
import { Select } from '../select/select';
import { focusFirstInvalidField } from './focus-first-invalid-field';
import { FormFieldImports } from './public_api';

@Component({
  selector: 'vx-test-host',
  imports: [FormField, FormRoot, FormFieldImports, Input, Select],
  template: `
    <form [formRoot]="form">
      <vx-form-field id="type-field">
        <label for="type" vxLabel>Type</label>
        <vx-select id="type" [formField]="form.type" [items]="types" />
      </vx-form-field>

      <vx-form-field id="title-field">
        <label for="title" vxLabel>Title</label>
        <input id="title" vxInput [formField]="form.title" />
        <vx-hint>Hint</vx-hint>
        <vx-error>Error</vx-error>
      </vx-form-field>

      <vx-form-field id="code-field">
        <label for="code" vxLabel>Code</label>
        <input id="code" vxInput [formField]="form.code" />
      </vx-form-field>

      <vx-form-field id="note-field">
        <label for="note" vxLabel>Note</label>
        <input id="note" vxInput [formField]="form.note" />
      </vx-form-field>

      <vx-form-field hideRequiredMarker id="tag-field">
        <label for="tag" vxLabel>Tag</label>
        <input id="tag" vxInput [formField]="form.tag" />
      </vx-form-field>

      <button type="submit">Submit</button>
    </form>
  `,
})
class TestHostComponent {
  readonly types = ['A', 'B'];
  // Declared in reverse DOM order to verify focus follows the DOM.
  readonly model = signal({
    title: '',
    type: null as string | null,
    code: '',
    note: '',
    tag: 'tag',
  });
  readonly noteRequired = signal(false);
  readonly submitted = signal(false);
  readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.title);
      required(schemaPath.type);
      required(schemaPath.code, { message: 'Code is missing' });
      minLength(schemaPath.code, 3);
      required(schemaPath.note, { when: () => this.noteRequired() });
      required(schemaPath.tag);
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
    expect(query('vx-hint')).not.toBeNull();
    expect(query('vx-error')).toBeNull();
  });

  it('marks a field invalid once it was touched', async () => {
    query('#title').dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(query('#title-field').hasAttribute('data-invalid')).toBe(true);
    expect(query('#title').getAttribute('aria-invalid')).toBe('true');
    expect(query('vx-error')).not.toBeNull();
    expect(query('vx-hint')).toBeNull();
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

  it('shows a projected vx-error instead of the generic message', async () => {
    query('#title').dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(query('#title-field vx-error').textContent?.trim()).toBe('Error');
  });

  it('shows a generic translated message without a projected vx-error', async () => {
    query<HTMLButtonElement>('button[type="submit"]').click();
    await fixture.whenStable();

    expect(query('#type-field vx-error').textContent?.trim()).toBe('Required');
  });

  it('prefers the message of the validation error', async () => {
    query('#code').dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(query('#code-field vx-error').textContent?.trim()).toBe(
      'Code is missing'
    );
  });

  it('interpolates the error params into the generic message', async () => {
    fixture.componentInstance.model.update(m => ({ ...m, code: 'ab' }));
    query('#code').dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(query('#code-field vx-error').textContent?.trim()).toBe(
      'At least 3 characters'
    );
  });

  it('marks form fields with a required control', () => {
    expect(query('#title-field').hasAttribute('data-required')).toBe(true);
    expect(query('#type-field').hasAttribute('data-required')).toBe(true);
    expect(query('#note-field').hasAttribute('data-required')).toBe(false);
  });

  it('updates the required marker with conditional rules', async () => {
    fixture.componentInstance.noteRequired.set(true);
    await fixture.whenStable();

    expect(query('#note-field').hasAttribute('data-required')).toBe(true);
    expect(query('#note').hasAttribute('required')).toBe(true);
  });

  it('hides the required marker on request', () => {
    expect(query('#tag-field').hasAttribute('data-required')).toBe(false);
    expect(query('#tag').hasAttribute('required')).toBe(true);
  });

  it('names a select by the label of its field', () => {
    const labelId = query('[ngCombobox]').getAttribute('aria-labelledby');

    expect(labelId).toBeTruthy();
    expect(query('#type-field label').id).toBe(labelId);
    expect(query('[ngCombobox]').hasAttribute('aria-label')).toBe(false);
  });

  it('announces a required select', () => {
    expect(query('[ngCombobox]').getAttribute('aria-required')).toBe('true');
  });
});
