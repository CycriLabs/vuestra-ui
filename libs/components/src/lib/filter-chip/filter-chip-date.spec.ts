import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { DateRange } from '../date-picker/date-utils';
import { FilterChipDate } from './filter-chip-date';

@Component({
  imports: [FilterChipDate],
  template: `
    <vx-filter-chip-date
      label="Due"
      [clearable]="clearable()"
      [(date)]="date"
    />
    <vx-filter-chip-date
      label="Created"
      selectionMode="range"
      [(range)]="range"
    />
  `,
})
class TestHost {
  readonly date = signal<Date | null>(null);
  readonly range = signal<DateRange | null>(null);
  readonly clearable = signal(true);
}

// jsdom lacks the popover API, without which the CDK skips inline overlays.
HTMLElement.prototype.showPopover ??= () => undefined;
HTMLElement.prototype.hidePopover ??= () => undefined;

describe('FilterChipDate', () => {
  async function create() {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { filterChip: { clear: 'Clear filter' } } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [provideL10n({ langToLocaleMapping: { en: 'en-US' } })],
    });
    const fixture = TestBed.createComponent(TestHost);
    await fixture.whenStable();
    const [due, created] = Array.from<HTMLButtonElement>(
      fixture.nativeElement.querySelectorAll('button')
    );
    return { fixture, host: fixture.componentInstance, due, created };
  }

  function popup(): HTMLElement {
    const element = document.querySelector<HTMLElement>('[data-test="popup"]');
    if (!element) {
      throw new Error('No popup');
    }
    return element;
  }

  /** The cell of a day of November 2026. */
  function day(date: number): HTMLElement {
    const key = `2026-11-${String(date).padStart(2, '0')}`;
    const cell = popup().querySelector<HTMLElement>(`[data-date="${key}"]`);
    if (!cell) {
      throw new Error(`No day ${key}`);
    }
    return cell;
  }

  function clearButton(): HTMLButtonElement | undefined {
    return Array.from(popup().querySelectorAll('button')).find(button =>
      button.textContent?.includes('Clear filter')
    );
  }

  it('picks a day and shows it in the chip', async () => {
    const { fixture, host, due } = await create();
    host.date.set(new Date(2026, 10, 1));
    await fixture.whenStable();
    expect(due.textContent).toContain('Nov 1, 2026');

    due.click();
    await fixture.whenStable();
    day(12).click();
    await fixture.whenStable();

    expect(host.date()).toEqual(new Date(2026, 10, 12));
    expect(due.textContent).toContain('Nov 12, 2026');
    expect(document.querySelector('[data-test="popup"]')).toBeNull();
  });

  it('closes on Escape and keeps the key from the page', async () => {
    const { fixture, due } = await create();
    const onWindow = vi.fn();
    window.addEventListener('keydown', onWindow);

    due.click();
    await fixture.whenStable();
    popup()?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    );
    await fixture.whenStable();
    window.removeEventListener('keydown', onWindow);

    expect(document.querySelector('[data-test="popup"]')).toBeNull();
    expect(onWindow).not.toHaveBeenCalled();
  });

  it('applies a range once both ends are picked', async () => {
    const { fixture, host, created } = await create();
    host.range.set({
      start: new Date(2026, 10, 2),
      end: new Date(2026, 10, 3),
    });
    await fixture.whenStable();

    created.click();
    await fixture.whenStable();
    day(5).click();
    await fixture.whenStable();
    expect(host.range()?.start).toEqual(new Date(2026, 10, 2));

    day(9).click();
    await fixture.whenStable();
    expect(host.range()).toEqual({
      start: new Date(2026, 10, 5),
      end: new Date(2026, 10, 9),
    });
    expect(created.textContent).toMatch(/Nov 5\s*–\s*9, 2026/);
  });

  it('clears the filter', async () => {
    const { fixture, host, due } = await create();

    due.click();
    await fixture.whenStable();
    expect(clearButton()).toBeUndefined();
    due.click();
    await fixture.whenStable();

    host.date.set(new Date(2026, 10, 1));
    await fixture.whenStable();
    due.click();
    await fixture.whenStable();
    clearButton()?.click();
    await fixture.whenStable();

    expect(host.date()).toBeNull();
    expect(due.classList).toContain('border-dashed');
  });

  it("doesn't offer to clear a default value", async () => {
    const { fixture, host, due } = await create();
    host.date.set(new Date(2026, 10, 1));
    host.clearable.set(false);
    await fixture.whenStable();

    due.click();
    await fixture.whenStable();

    expect(clearButton()).toBeUndefined();
    expect(due.textContent).toContain('Nov 1, 2026');
  });
});
