import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { FilterOption } from './filter-chip-menu';
import { FilterChipSearch, RemoteSearch } from './filter-chip-search';

@Component({
  imports: [FilterChipSearch],
  template: `
    <vx-filter-chip-search
      label="Person"
      [multiple]="multiple()"
      [options]="options()"
      [remote]="remote()"
      [(selected)]="selected"
    />
  `,
})
class TestHost {
  readonly options = signal<FilterOption<string>[]>([
    { value: 'alice', label: 'Alice Doe', group: 'Sales' },
    { value: 'bob', label: 'Bob Roe', group: 'Sales' },
    { value: 'carol', label: 'Carol Poe', group: 'Support' },
  ]);
  readonly remote = signal<RemoteSearch<string> | undefined>(undefined);
  readonly selected = signal<readonly string[]>([]);
  readonly multiple = signal(true);
}

// jsdom lacks the popover API, without which the CDK skips inline overlays.
HTMLElement.prototype.showPopover ??= () => undefined;
HTMLElement.prototype.hidePopover ??= () => undefined;
// jsdom doesn't scroll; the listbox keeps the active option in view.
Element.prototype.scrollIntoView ??= () => undefined;

describe('FilterChipSearch', () => {
  async function create() {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              filterChip: {
                clear: 'Clear filter',
                search: 'Search',
                noMatches: 'No matches',
                loading: 'Loading',
                error: 'Not loaded',
              },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
    });
    const fixture = TestBed.createComponent(TestHost);
    await fixture.whenStable();
    const chip: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');
    return { fixture, host: fixture.componentInstance, chip };
  }

  function popup(): HTMLElement | null {
    return document.querySelector<HTMLElement>('[data-test="popup"]');
  }

  function options(): HTMLElement[] {
    return Array.from(
      popup()?.querySelectorAll<HTMLElement>('[role="option"]') ?? []
    );
  }

  function option(label: string): HTMLElement {
    const match = options().find(element =>
      element.textContent?.includes(label)
    );
    if (!match) {
      throw new Error(`No option "${label}"`);
    }
    return match;
  }

  async function search(
    fixture: { whenStable(): Promise<unknown> },
    text: string
  ) {
    const input = popup()?.querySelector<HTMLInputElement>('input');
    if (!input) {
      throw new Error('No search field');
    }
    input.value = text;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  it('searches the options by label and group', async () => {
    const { fixture, chip } = await create();

    chip.click();
    await fixture.whenStable();
    expect(options()).toHaveLength(3);

    await search(fixture, 'bob');
    expect(options().map(element => element.textContent?.trim())).toEqual([
      expect.stringContaining('Bob Roe'),
    ]);

    await search(fixture, 'support');
    expect(options()).toHaveLength(1);

    await search(fixture, 'nobody');
    expect(popup()?.textContent).toContain('No matches');
  });

  it('closes on Escape and keeps the key from the page', async () => {
    const { fixture, chip } = await create();
    const onWindow = vi.fn();
    window.addEventListener('keydown', onWindow);

    chip.click();
    await fixture.whenStable();
    popup()
      ?.querySelector('input')
      ?.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
      );
    await fixture.whenStable();
    window.removeEventListener('keydown', onWindow);

    expect(popup()).toBeNull();
    expect(onWindow).not.toHaveBeenCalled();
  });

  it('picks several options and keeps those hidden by the search', async () => {
    const { fixture, host, chip } = await create();

    chip.click();
    await fixture.whenStable();
    option('Alice').click();
    await fixture.whenStable();
    await search(fixture, 'carol');
    option('Carol').click();
    await fixture.whenStable();

    expect(host.selected()).toEqual(['alice', 'carol']);
    expect(chip.textContent).toContain('Alice Doe +1');
  });

  it('picks a single option and closes', async () => {
    const { fixture, host, chip } = await create();
    host.multiple.set(false);
    host.selected.set(['alice']);
    await fixture.whenStable();

    chip.click();
    await fixture.whenStable();
    option('Bob').click();
    await fixture.whenStable();

    expect(host.selected()).toEqual(['bob']);
    expect(popup()).toBeNull();
  });

  it('clears the filter', async () => {
    const { fixture, host, chip } = await create();
    host.selected.set(['bob']);
    await fixture.whenStable();

    chip.click();
    await fixture.whenStable();
    Array.from(popup()?.querySelectorAll('button') ?? [])
      .find(button => button.textContent?.includes('Clear filter'))
      ?.click();
    await fixture.whenStable();

    expect(host.selected()).toEqual([]);
    expect(chip.classList).toContain('border-dashed');
  });

  it('leaves the search to a remote search', async () => {
    const { fixture, host, chip } = await create();
    const remoteSearch = vi.fn();
    const status = signal<'loading' | 'error' | null>(null);
    host.remote.set({
      search: remoteSearch,
      selected: () => [{ value: 'dave', label: 'Dave Loe' }],
      status,
    });
    host.selected.set(['dave']);
    await fixture.whenStable();
    expect(chip.textContent).toContain('Dave Loe');

    chip.click();
    await fixture.whenStable();
    await search(fixture, ' bob ');
    expect(options()).toHaveLength(3);
    await vi.waitFor(() =>
      expect(remoteSearch).toHaveBeenCalledExactlyOnceWith('bob')
    );

    host.options.set([]);
    await fixture.whenStable();
    expect(popup()?.textContent).toContain('No matches');
    status.set('loading');
    await fixture.whenStable();
    expect(popup()?.textContent).toContain('Loading');
    status.set('error');
    await fixture.whenStable();
    expect(popup()?.textContent).toContain('Not loaded');

    popup()
      ?.querySelector('input')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await vi.waitFor(() => expect(remoteSearch).toHaveBeenLastCalledWith(''));
  });
});
