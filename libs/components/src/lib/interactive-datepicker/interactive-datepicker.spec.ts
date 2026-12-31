import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  disabled,
  form,
  FormField,
  minDate,
  readonly,
  required,
} from '@angular/forms/signals';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { FormFieldImports } from '../form-field/public_api';
import { InteractiveDatepicker } from './interactive-datepicker';

@Component({
  imports: [InteractiveDatepicker, FormField, FormFieldImports],
  template: `
    <vx-form-field id="field">
      <label for="follow-up" vxLabel>Follow-up</label>
      <vx-interactive-datepicker id="follow-up" [formField]="form.followUp" />
    </vx-form-field>
  `,
})
class Host {
  readonly isDisabled = signal(false);
  readonly isReadonly = signal(false);
  readonly model = signal({ followUp: null as Date | null });
  readonly form = form(this.model, path => {
    required(path.followUp);
    minDate(path.followUp, new Date(2026, 9, 10));
    disabled(path.followUp, () => this.isDisabled());
    readonly(path.followUp, () => this.isReadonly());
  });
}

describe('InteractiveDatepicker', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [provideL10n({ langToLocaleMapping: { en: 'en-US' } })],
    });
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function create() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const trigger = () =>
      document.querySelector('[data-test="trigger"]') as HTMLButtonElement;
    const popup = () => document.querySelector('[data-test="popup"]');
    const cell = (key: string) =>
      popup()?.querySelector(`[data-date="${key}"]`) as HTMLElement;
    const click = async (target: HTMLElement) => {
      target.click();
      await fixture.whenStable();
    };
    return {
      fixture,
      host: fixture.componentInstance,
      trigger,
      popup,
      cell,
      click,
    };
  }

  it('picks a date into the bound field and marks it as touched', async () => {
    const { host, trigger, popup, cell, click } = await create();

    expect(trigger().id).toBe('follow-up');
    expect(trigger().getAttribute('aria-haspopup')).toBe('dialog');
    expect(host.form.followUp().touched()).toBe(false);

    host.model.set({ followUp: new Date(2026, 9, 15) });
    await click(trigger());
    expect(popup()).not.toBeNull();
    // the focus moves into the calendar, which doesn't touch the field
    expect(host.form.followUp().touched()).toBe(false);

    await click(cell('2026-10-20'));

    expect(host.model().followUp).toEqual(new Date(2026, 9, 20));
    expect(popup()).toBeNull();
    expect(document.activeElement).toBe(trigger());
    expect(host.form.followUp().touched()).toBe(true);
  });

  it('closes on Escape and keeps the key from the page', async () => {
    const { fixture, trigger, popup, click } = await create();
    const onWindow = vi.fn();
    window.addEventListener('keydown', onWindow);

    await click(trigger());
    popup()?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    );
    await fixture.whenStable();
    window.removeEventListener('keydown', onWindow);

    expect(popup()).toBeNull();
    expect(onWindow).not.toHaveBeenCalled();
  });

  it('disables the days before minDate()', async () => {
    const { host, trigger, cell, click } = await create();

    host.model.set({ followUp: new Date(2026, 9, 15) });
    await click(trigger());

    expect(cell('2026-10-09').getAttribute('aria-disabled')).toBe('true');
    expect(cell('2026-10-10').getAttribute('aria-disabled')).toBeNull();
  });

  it('shows the error state once the date was left', async () => {
    const { fixture, trigger } = await create();
    const field = document.querySelector('#field') as HTMLElement;

    expect(trigger().getAttribute('aria-invalid')).toBeNull();

    trigger().dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(trigger().getAttribute('aria-invalid')).toBe('true');
    expect(trigger().classList).toContain('text-destructive');
    expect(field.getAttribute('data-invalid')).toBe('true');
    expect(field.getAttribute('data-required')).toBe('true');
  });

  it("doesn't open when disabled", async () => {
    const { host, fixture, trigger, popup, click } = await create();

    host.isDisabled.set(true);
    await fixture.whenStable();
    await click(trigger());

    expect(trigger().disabled).toBe(true);
    expect(popup()).toBeNull();
  });

  it("stays focusable but doesn't open when read-only", async () => {
    const { host, fixture, trigger, popup, click } = await create();

    host.isReadonly.set(true);
    await fixture.whenStable();
    await click(trigger());

    expect(trigger().disabled).toBe(false);
    expect(trigger().getAttribute('aria-disabled')).toBe('true');
    expect(trigger().getAttribute('aria-haspopup')).toBeNull();
    expect(popup()).toBeNull();
  });
});
