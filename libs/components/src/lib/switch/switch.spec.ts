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
import { Switch } from './switch';

@Component({
  selector: 'vx-test-host',
  imports: [FormField, FormFieldImports, FormRoot, Switch],
  template: `
    <form [formRoot]="form">
      <vx-form-field id="consent-field">
        <div class="flex items-center gap-2">
          <vx-switch id="consent" [formField]="form.consent" />
          <label for="consent" vxLabel>Consent</label>
        </div>
      </vx-form-field>
      <button type="submit">Submit</button>
    </form>
  `,
})
class TestHostComponent {
  readonly readonlyState = signal(false);
  readonly model = signal({ consent: false });
  readonly form = form(
    this.model,
    path => {
      required(path.consent, { message: 'Please consent' });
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

describe('Switch in a form field', () => {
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

  it('announces the switch as required', () => {
    expect(query('#consent-field').hasAttribute('data-required')).toBe(true);
    expect(query('#consent').getAttribute('aria-required')).toBe('true');
    expect(query('#consent').hasAttribute('aria-invalid')).toBe(false);
  });

  it('marks the field touched on blur and shows the error', async () => {
    query('#consent').dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(fixture.componentInstance.form.consent().touched()).toBe(true);
    expect(query('#consent-field').hasAttribute('data-invalid')).toBe(true);
    expect(query('#consent').getAttribute('aria-invalid')).toBe('true');
    expect(query('vx-error').textContent?.trim()).toBe('Please consent');
  });

  it('focuses the switch on an invalid submit', async () => {
    query<HTMLButtonElement>('button[type="submit"]').click();
    await fixture.whenStable();

    expect(document.activeElement).toBe(query('#consent'));
  });

  it('cannot be toggled while read-only', async () => {
    fixture.componentInstance.readonlyState.set(true);
    await fixture.whenStable();
    const button = query<HTMLButtonElement>('#consent');

    expect(button.getAttribute('aria-readonly')).toBe('true');
    expect(button.disabled).toBe(false);

    button.click();
    button.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    await fixture.whenStable();

    expect(fixture.componentInstance.model().consent).toBe(false);
    expect(button.getAttribute('aria-checked')).toBe('false');
  });
});
