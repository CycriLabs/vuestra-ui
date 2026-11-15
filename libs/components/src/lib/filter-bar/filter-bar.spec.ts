import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { FilterBar } from './filter-bar';
import {
  dateRangeFilter,
  multiSelectFilter,
  searchFilter,
  selectFilter,
  valueFilter,
} from './filter-definitions';
import { filterState } from './filter-state';

@Component({
  imports: [FilterBar],
  template: `<vx-filter-bar label="Filter issues" [state]="filters" />`,
})
class TestHost {
  readonly organizations = signal([{ value: 'org-1', label: 'Acme' }]);
  readonly filters = filterState(
    {
      search: searchFilter({ label: 'search', debounce: 10 }),
      status: selectFilter({
        label: 'status',
        options: () => [
          { value: 'OPEN', label: 'Open' },
          { value: 'DONE', label: 'Done' },
        ],
      }),
      type: multiSelectFilter({
        label: 'type',
        options: () => [
          { value: 'BUG', label: 'Bug' },
          { value: 'STORY', label: 'Story' },
        ],
      }),
      person: selectFilter({
        label: 'person',
        options: () => [
          { value: 'alice', label: 'Alice' },
          { value: 'bob', label: 'Bob' },
        ],
        searchable: true,
      }),
      organization: selectFilter({
        label: 'organization',
        options: this.organizations,
        hidden: () => this.organizations().length < 2,
      }),
      created: dateRangeFilter({ label: 'created' }),
      schedule: valueFilter(),
    },
    { url: false }
  );
}

// jsdom lacks the popover API, without which the CDK skips inline overlays.
HTMLElement.prototype.showPopover ??= () => undefined;
HTMLElement.prototype.hidePopover ??= () => undefined;
Element.prototype.scrollIntoView ??= () => undefined;

describe('FilterBar', () => {
  async function create() {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              search: 'Search',
              status: 'Status',
              type: 'Type',
              person: 'Person',
              organization: 'Organization',
              created: 'Created',
              filterBar: { clear: 'Clear filters' },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideRouter([]),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
      ],
    });
    const fixture = TestBed.createComponent(TestHost);
    await fixture.whenStable();
    const bar: HTMLElement =
      fixture.nativeElement.querySelector('vx-filter-bar');
    return { fixture, bar, filters: fixture.componentInstance.filters };
  }

  function chips(bar: HTMLElement): string[] {
    return Array.from(bar.querySelectorAll('[vx-filter-chip]')).map(
      chip => chip.textContent?.replace(/add|expand_more/g, '').trim() ?? ''
    );
  }

  function button(bar: HTMLElement, text: string): HTMLButtonElement {
    const match = Array.from(bar.querySelectorAll('button')).find(element =>
      element.textContent?.includes(text)
    );
    if (!match) {
      throw new Error(`No button "${text}"`);
    }
    return match;
  }

  function item(label: string): HTMLElement {
    const match = Array.from(
      document.querySelectorAll<HTMLElement>('[vxMenuItem], [vxmenuitem]')
    ).find(element => element.textContent?.includes(label));
    if (!match) {
      throw new Error(`No menu item "${label}"`);
    }
    return match;
  }

  it('shows the filters with a control in their order', async () => {
    const { fixture, bar } = await create();

    expect(bar.getAttribute('role')).toBe('search');
    expect(bar.getAttribute('aria-label')).toBe('Filter issues');
    expect(
      bar.querySelector('input[type="search"]')?.getAttribute('aria-label')
    ).toBe('Search');
    expect(chips(bar)).toEqual(['Status', 'Type', 'Person', 'Created']);

    fixture.componentInstance.organizations.update(organizations => [
      ...organizations,
      { value: 'org-2', label: 'Globex' },
    ]);
    await fixture.whenStable();
    expect(chips(bar)).toEqual([
      'Status',
      'Type',
      'Person',
      'Organization',
      'Created',
    ]);
  });

  it('applies picked options', async () => {
    const { fixture, bar, filters } = await create();

    button(bar, 'Status').click();
    await fixture.whenStable();
    item('Done').click();
    await fixture.whenStable();
    button(bar, 'Type').click();
    await fixture.whenStable();
    item('Bug').click();
    await fixture.whenStable();

    expect(filters.value().status).toBe('DONE');
    expect(filters.value().type).toEqual(['BUG']);
    expect(chips(bar)).toEqual([
      'Status Done',
      'Type Bug',
      'Person',
      'Created',
    ]);
  });

  it('offers a search field for searchable filters', async () => {
    const { fixture, bar, filters } = await create();

    expect(bar.querySelector('vx-filter-chip-search')).not.toBeNull();
    button(bar, 'Person').click();
    await fixture.whenStable();
    expect(document.querySelector('[data-test="popup"] input')).not.toBeNull();
    Array.from(document.querySelectorAll<HTMLElement>('[role="option"]'))
      .find(option => option.textContent?.includes('Bob'))
      ?.click();
    await fixture.whenStable();

    expect(filters.value().person).toBe('bob');
  });

  it('applies the search after a pause', async () => {
    const { fixture, bar, filters } = await create();
    const input = bar.querySelector<HTMLInputElement>('input[type="search"]');
    if (!input) {
      throw new Error('No search');
    }

    input.value = 'desk ';
    input.dispatchEvent(new Event('input'));
    expect(filters.value().search).toBe('');

    await vi.waitFor(() => expect(filters.value().search).toBe('desk'));
    await fixture.whenStable();
    expect(input.value).toBe('desk ');
  });

  it('clears all filters, also those without a control', async () => {
    const { fixture, bar, filters } = await create();
    expect(bar.textContent).not.toContain('Clear filters');

    filters.set({ status: 'OPEN', schedule: 'schedule-1', search: 'desk' });
    await fixture.whenStable();
    button(bar, 'Clear filters').click();
    await fixture.whenStable();

    expect(filters.active()).toBe(false);
    expect(filters.value().schedule).toBeNull();
    expect(
      bar.querySelector<HTMLInputElement>('input[type="search"]')?.value
    ).toBe('');
    expect(bar.textContent).not.toContain('Clear filters');
  });
});
