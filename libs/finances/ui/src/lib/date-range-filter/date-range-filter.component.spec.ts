import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import {
  DateRange,
  DateRangeFilterComponent,
} from './date-range-filter.component';

describe('DateRangeFilterComponent', () => {
  async function create() {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [provideL10n({ langToLocaleMapping: { en: 'en-US' } })],
    });
    const fixture = TestBed.createComponent(DateRangeFilterComponent);
    fixture.componentRef.setInput('start', new Date(2026, 9, 1));
    fixture.componentRef.setInput('end', new Date(2026, 11, 31));
    const changes: DateRange[] = [];
    fixture.componentInstance.dateRangeChanged.subscribe(range =>
      changes.push(range)
    );
    await fixture.whenStable();
    const field = (name: string) =>
      fixture.nativeElement.querySelector(
        `[data-test=${name}]`
      ) as HTMLInputElement;
    /** Types the text key by key. */
    const type = async (name: string, text: string) => {
      for (let length = 1; length <= text.length; length++) {
        field(name).value = text.slice(0, length);
        field(name).dispatchEvent(new Event('input'));
        await fixture.whenStable();
      }
    };
    return { changes, field, type, fixture };
  }

  it('should report a typed day when the field is left', async () => {
    const { changes, field, type } = await create();

    await type('end', '12/20/2026');
    expect(changes).toEqual([]);
    expect(field('end').value).toBe('12/20/2026');

    field('end').dispatchEvent(new FocusEvent('blur'));
    expect(changes).toEqual([
      { start: new Date(2026, 9, 1), end: new Date(2026, 11, 20) },
    ]);
  });

  it('should report a typed day on Enter', async () => {
    const { changes, field, type } = await create();

    await type('start', '12/05/2026');
    field('start').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })
    );

    expect(changes).toEqual([
      { start: new Date(2026, 11, 5), end: new Date(2026, 11, 31) },
    ]);
  });

  it('should report a later range only once both days are typed', async () => {
    const { changes, field, type } = await create();

    await type('start', '01/01/2027');
    field('start').dispatchEvent(
      new FocusEvent('blur', { relatedTarget: field('end') })
    );
    expect(changes).toEqual([]);

    await type('end', '01/31/2027');
    field('end').dispatchEvent(new FocusEvent('blur'));
    expect(changes).toEqual([
      { start: new Date(2027, 0, 1), end: new Date(2027, 0, 31) },
    ]);
  });

  it('should swap reversed days when the focus moves to the calendar button', async () => {
    const { changes, field, type } = await create();

    await type('end', '09/01/2026');
    field('end').dispatchEvent(
      new FocusEvent('blur', { relatedTarget: field('toggle') })
    );

    expect(changes).toEqual([
      { start: new Date(2026, 8, 1), end: new Date(2026, 9, 1) },
    ]);
  });

  it('should not report an incomplete or unchanged range', async () => {
    const { changes, field, type } = await create();

    field('end').dispatchEvent(new FocusEvent('blur'));
    await type('end', '12/');
    field('end').value = '';
    field('end').dispatchEvent(new Event('input'));
    field('end').dispatchEvent(new FocusEvent('blur'));

    expect(changes).toEqual([]);
  });
});
