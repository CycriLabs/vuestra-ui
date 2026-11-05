import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, FormField, MIN_DATE, minDate } from '@angular/forms/signals';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { DatePicker } from './date-picker';
import { DateRangePicker } from './date-range-picker';
import { maxDateRange, minDateRange } from './date-range-rules';
import { DateRange } from './date-utils';

const MIN = new Date(2026, 9, 10);
const MAX = new Date(2026, 9, 20);

@Component({
  imports: [DatePicker, DateRangePicker, FormField],
  template: `
    <vx-date-picker
      locale="de-DE"
      [formField]="form.date"
      [startAt]="startAt"
    />
    <vx-date-range-picker
      locale="de-DE"
      [formField]="form.range"
      [startAt]="startAt"
    />
  `,
})
class Host {
  readonly startAt = new Date(2026, 9, 15);
  readonly limited = signal(true);
  readonly model = signal({
    date: null as Date | null,
    range: null as DateRange | null,
  });
  readonly form = form(this.model, path => {
    minDate(path.date, MIN);
    minDateRange(path.range, MIN, { when: () => this.limited() });
    maxDateRange(path.range, () => MAX, { message: 'Too late' });
  });
}

describe('date limits from the schema', () => {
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
    const open = async (picker: string) => {
      (
        document.querySelector(`${picker} [data-test="toggle"]`) as HTMLElement
      ).click();
      await fixture.whenStable();
    };
    const disabled = (key: string) =>
      document
        .querySelector(`[data-test="popup"] [data-date="${key}"]`)
        ?.getAttribute('aria-disabled') === 'true';
    return { fixture, host: fixture.componentInstance, open, disabled };
  }

  it('disables the days before minDate() in vx-date-picker', async () => {
    const { open, disabled } = await create();

    await open('vx-date-picker');

    expect(disabled('2026-10-09')).toBe(true);
    expect(disabled('2026-10-10')).toBe(false);
    expect(disabled('2026-10-25')).toBe(false);
  });

  it('disables the days outside the range rules in vx-date-range-picker', async () => {
    const { open, disabled } = await create();

    await open('vx-date-range-picker');

    expect(disabled('2026-10-09')).toBe(true);
    expect(disabled('2026-10-10')).toBe(false);
    expect(disabled('2026-10-20')).toBe(false);
    expect(disabled('2026-10-21')).toBe(true);
  });

  it('reports minDate and maxDate errors for a range', async () => {
    const { host } = await create();
    const errors = () => host.form.range().errors();

    host.model.update(model => ({
      ...model,
      range: { start: new Date(2026, 9, 10), end: new Date(2026, 9, 20) },
    }));
    expect(errors()).toEqual([]);

    host.model.update(model => ({
      ...model,
      range: { start: new Date(2026, 9, 9), end: new Date(2026, 9, 21) },
    }));
    expect(errors()).toEqual([
      expect.objectContaining({ kind: 'minDate', minDate: MIN }),
      expect.objectContaining({
        kind: 'maxDate',
        maxDate: MAX,
        message: 'Too late',
      }),
    ]);
  });

  it('drops the limit while `when` is false', async () => {
    const { host } = await create();

    host.model.update(model => ({
      ...model,
      range: { start: new Date(2026, 9, 1), end: null },
    }));
    expect(
      host.form
        .range()
        .errors()
        .map(error => error.kind)
    ).toEqual(['minDate']);

    host.limited.set(false);
    expect(host.form.range().errors()).toEqual([]);
    expect(host.form.range().metadata(MIN_DATE)?.()).toBeUndefined();
  });
});
