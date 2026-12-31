import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, FormField, required } from '@angular/forms/signals';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { FormFieldImports } from '../form-field/public_api';
import { DatePickerMode } from './date-format';
import { DatePicker } from './date-picker';
import { DateRangePicker } from './date-range-picker';
import { DateRange } from './date-utils';

@Component({
  imports: [DatePicker, DateRangePicker, FormField, FormFieldImports],
  template: `
    <vx-form-field id="field">
      <label for="date" vxLabel>Date</label>
      <vx-date-picker
        id="date"
        [formField]="form.date"
        [locale]="locale()"
        [mode]="mode()"
        [startAt]="startAt"
      />
    </vx-form-field>
    <vx-date-range-picker
      locale="de-DE"
      [startAt]="startAt"
      [(value)]="range"
    />
  `,
})
class Host {
  readonly mode = signal<DatePickerMode>('date');
  readonly locale = signal('de-DE');
  readonly startAt = new Date(2026, 9, 15);
  readonly model = signal({ date: null as Date | null });
  readonly form = form(this.model, path => required(path.date));
  readonly range = signal<DateRange | null>(null);
}

describe('DatePicker', () => {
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

  async function create(setup?: (host: Host) => void) {
    const fixture = TestBed.createComponent(Host);
    setup?.(fixture.componentInstance);
    const element: HTMLElement = fixture.nativeElement;
    document.body.appendChild(element);
    await fixture.whenStable();
    const within = (scope: string) => (name: string) =>
      document.querySelector(`${scope} [data-test="${name}"]`) as HTMLElement;
    const picker = within('vx-date-picker');
    const rangePicker = within('vx-date-range-picker');
    const popup = () =>
      document.querySelector('[data-test="popup"]') as HTMLElement | null;
    const cell = (key: string) =>
      popup()?.querySelector(`[data-date="${key}"]`) as HTMLElement;
    const type = async (input: HTMLElement, text: string) => {
      (input as HTMLInputElement).value = text;
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new Event('blur'));
      await fixture.whenStable();
    };
    const click = async (target: HTMLElement) => {
      target.click();
      await fixture.whenStable();
    };
    const keydown = async (target: HTMLElement, key: string) => {
      target.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true })
      );
      await fixture.whenStable();
    };
    return {
      fixture,
      host: fixture.componentInstance,
      element,
      picker,
      rangePicker,
      popup,
      cell,
      type,
      click,
      keydown,
    };
  }

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('should show the format of the locale and parse typed dates', async () => {
    const { host, picker, type } = await create();

    expect(picker('input').getAttribute('placeholder')).toBe('DD.MM.YYYY');
    expect(picker('input').id).toBe('date');

    await type(picker('input'), '7.10.26');

    expect(host.model().date).toEqual(new Date(2026, 9, 7));
    expect((picker('input') as HTMLInputElement).value).toBe('07.10.2026');
  });

  it('should report invalid text as a parse error to the form field', async () => {
    const { host, element, picker, type } = await create();

    await type(picker('input'), '31.02.2026');

    expect(host.model().date).toBeNull();
    expect(
      host.form
        .date()
        .errors()
        .map(error => error.kind)
    ).toContain('parse');
    expect(picker('input').getAttribute('aria-invalid')).toBe('true');
    expect(element.querySelector('#field')?.getAttribute('data-invalid')).toBe(
      'true'
    );
  });

  it('should pick a date in the popup and return the focus', async () => {
    const { host, picker, popup, cell, click } = await create();

    expect(picker('toggle').getAttribute('aria-expanded')).toBe('false');
    await click(picker('toggle'));

    expect(picker('toggle').getAttribute('aria-expanded')).toBe('true');
    expect(popup()?.getAttribute('role')).toBe('dialog');
    expect(document.activeElement).toBe(cell('2026-10-15'));

    await click(cell('2026-10-20'));

    expect(host.model().date).toEqual(new Date(2026, 9, 20));
    expect(popup()).toBeNull();
    expect(document.activeElement).toBe(picker('toggle'));
    expect((picker('input') as HTMLInputElement).value).toBe('20.10.2026');
  });

  it('should open with Alt+ArrowDown and close with Escape', async () => {
    const { picker, popup, cell, fixture } = await create();

    picker('input').dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        altKey: true,
        bubbles: true,
      })
    );
    await fixture.whenStable();
    expect(popup()).not.toBeNull();

    const onWindow = vi.fn();
    window.addEventListener('keydown', onWindow);
    cell('2026-10-15').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    );
    await fixture.whenStable();
    window.removeEventListener('keydown', onWindow);
    expect(onWindow).not.toHaveBeenCalled();
    expect(popup()).toBeNull();
    expect(document.activeElement).toBe(picker('toggle'));
  });

  it('should keep the time when picking a day in the datetime mode', async () => {
    const { host, picker, popup, cell, click, type } = await create(host =>
      host.mode.set('datetime')
    );

    await type(picker('input'), '01.10.2026, 14:30');
    expect(host.model().date).toEqual(new Date(2026, 9, 1, 14, 30));

    await click(picker('toggle'));
    await click(cell('2026-10-20'));

    expect(host.model().date).toEqual(new Date(2026, 9, 20, 14, 30));
    // stays open to pick the time
    const hours = popup()?.querySelector(
      '[data-test="hours"]'
    ) as HTMLInputElement;
    hours.value = '9';
    hours.dispatchEvent(new Event('input'));
    await click(popup()?.querySelector('[data-test="done"]') as HTMLElement);

    expect(host.model().date).toEqual(new Date(2026, 9, 20, 9, 30));
    expect(popup()).toBeNull();
  });

  it('should show 12 hours with AM and PM in a locale like en-US', async () => {
    const { host, picker, popup, click, type } = await create(host => {
      host.mode.set('time');
      host.locale.set('en-US');
    });

    await type(picker('input'), '2:30 PM');
    expect(host.model().date?.getHours()).toBe(14);

    await click(picker('toggle'));
    const field = (name: string) =>
      popup()?.querySelector(`[data-test="${name}"]`) as HTMLInputElement;
    expect(field('hours').value).toBe('2');
    expect(field('hours').getAttribute('max')).toBe('12');
    expect(field('pm').getAttribute('aria-pressed')).toBe('true');

    await click(field('am'));
    expect(host.model().date?.getHours()).toBe(2);

    field('hours').value = '12';
    field('hours').dispatchEvent(new Event('input'));
    // 12 AM is midnight
    expect(host.model().date?.getHours()).toBe(0);
    await click(field('pm'));
    expect(host.model().date?.getHours()).toBe(12);
    expect(host.model().date?.getMinutes()).toBe(30);
  });

  it('should pick a month in the month mode', async () => {
    const { host, picker, cell, click } = await create(host =>
      host.mode.set('month')
    );

    await click(picker('toggle'));
    await click(cell('2026-03'));

    expect(host.model().date).toEqual(new Date(2026, 2, 1));
  });

  it('should pick and type ranges', async () => {
    const { host, rangePicker, cell, click, type, popup } = await create();

    await click(rangePicker('toggle'));
    await click(cell('2026-10-05'));
    expect(popup()).not.toBeNull();
    await click(cell('2026-10-09'));

    expect(host.range()).toEqual({
      start: new Date(2026, 9, 5),
      end: new Date(2026, 9, 9),
    });
    expect(popup()).toBeNull();
    expect((rangePicker('end') as HTMLInputElement).value).toBe('09.10.2026');

    await type(rangePicker('end'), '01.10.2026');

    expect(host.range()).toEqual({
      start: new Date(2026, 9, 1),
      end: new Date(2026, 9, 5),
    });
  });

  it('should keep a reversed range until the focus leaves the fields', async () => {
    const { host, rangePicker, type } = await create();
    await type(rangePicker('start'), '05.10.2026');
    await type(rangePicker('end'), '09.10.2026');

    const start = rangePicker('start') as HTMLInputElement;
    start.value = '01.11.2026';
    start.dispatchEvent(new Event('input'));
    start.dispatchEvent(
      new FocusEvent('blur', { relatedTarget: rangePicker('end') })
    );
    await type(rangePicker('end'), '30.11.2026');

    expect(host.range()).toEqual({
      start: new Date(2026, 10, 1),
      end: new Date(2026, 10, 30),
    });
  });
});
