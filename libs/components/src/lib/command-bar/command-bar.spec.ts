import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { CommandBar } from './command-bar';
import { CommandBarButton } from './command-bar-button';
import { CommandBarService } from './command-bar.service';
import { CommandItem } from './models';
import { COMMAND_CLIENT, CommandClient } from './providers';

@Component({
  imports: [CommandBar, CommandBarButton],
  template: `
    <vx-command-bar>
      <ng-template #quickLinks>
        <p data-test="quick-links">Quick links</p>
      </ng-template>
    </vx-command-bar>
    <vx-command-bar-button />
  `,
})
class Host {}

describe('CommandBar', () => {
  const runTheme = vi.fn();
  const items: CommandItem[] = [
    { id: 'persons', title: 'Persons', group: 'Pages', url: '/persons' },
    {
      id: 'projects',
      title: 'Projects',
      description: 'All projects',
      group: 'Pages',
      url: '/projects',
    },
    { id: 'theme', title: 'Switch theme', group: 'Actions', run: runTheme },
  ];
  let search: ReturnType<typeof vi.fn<CommandClient['search']>>;

  beforeEach(() => {
    runTheme.mockReset();
    search = vi.fn<CommandClient['search']>(async ({ query }) =>
      items.filter(item =>
        item.title.toLowerCase().includes(query.toLowerCase())
      )
    );
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              commandBar: {
                search: 'Search…',
                label: 'Search pages and actions',
                clear: 'Clear the search',
                empty: 'No results for “{{query}}”',
                error: 'The search failed.',
                count: '{{count}} results',
              },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideRouter([]),
        { provide: COMMAND_CLIENT, useValue: { search } },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(CommandBarService).close();
    document.body.innerHTML = '';
  });

  async function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();

    const input = () =>
      document.querySelector<HTMLInputElement>('[data-test="command-input"]');
    const options = () => [
      ...document.querySelectorAll<HTMLElement>('[data-test="command-option"]'),
    ];
    const open = async () => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'k', ctrlKey: true })
      );
      await vi.waitFor(() => expect(input()).not.toBeNull());
      await fixture.whenStable();
    };
    const type = async (text: string) => {
      const field = input() as HTMLInputElement;
      field.value = text;
      field.dispatchEvent(new Event('input'));
      await vi.waitFor(() => expect(search).toHaveBeenCalled());
      await vi.waitFor(() =>
        expect(
          document.querySelector('[data-test="status"]')?.textContent
        ).not.toBe('')
      );
      await fixture.whenStable();
    };
    const key = async (name: string) => {
      input()?.dispatchEvent(
        new KeyboardEvent('keydown', { key: name, cancelable: true })
      );
      await fixture.whenStable();
    };
    return { fixture, input, options, open, type, key };
  }

  it('opens with Ctrl+K and shows the quick links until something is typed', async () => {
    const { input, open } = await setup();

    await open();

    const field = input() as HTMLInputElement;
    expect(field.getAttribute('role')).toBe('combobox');
    expect(field.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(field);
    expect(document.querySelector('[data-test="quick-links"]')).not.toBeNull();
    expect(
      document.querySelector('[role="dialog"]')?.getAttribute('aria-label')
    ).toBe('Search pages and actions');
  });

  it('lists the results in labelled groups and marks the match', async () => {
    const { input, options, open, type } = await setup();
    await open();

    await type('e');

    expect(search).toHaveBeenLastCalledWith({ query: 'e' });
    const text = (selector: string) =>
      options().map(option =>
        option.querySelector(selector)?.textContent?.replace(/\s+/g, '')
      );
    expect(text('vx-command-highlight')).toEqual([
      'Persons',
      'Projects',
      'Switchtheme',
    ]);
    expect(text('[data-test="description"]')).toEqual([
      undefined,
      'Allprojects',
      undefined,
    ]);
    const groups = [...document.querySelectorAll('[role="group"]')];
    expect(
      groups.map(
        group =>
          document.getElementById(group.getAttribute('aria-labelledby') ?? '')
            ?.textContent
      )
    ).toEqual([' Pages ', ' Actions ']);
    expect(options()[0].querySelector('mark')?.textContent).toBe('e');

    const field = input() as HTMLInputElement;
    expect(field.getAttribute('aria-expanded')).toBe('true');
    expect(field.getAttribute('aria-activedescendant')).toBe(options()[0].id);
    expect(
      document.querySelector('[data-test="status"]')?.textContent
    ).toContain('3 results');
  });

  it('moves through the results with the arrow keys and opens a link on Enter', async () => {
    const { input, options, open, type, key } = await setup();
    const navigate = vi
      .spyOn(TestBed.inject(Router), 'navigateByUrl')
      .mockResolvedValue(true);
    await open();
    await type('p');

    await key('ArrowDown');
    expect(input()?.getAttribute('aria-activedescendant')).toBe(
      options()[1].id
    );
    expect(options()[1].getAttribute('aria-selected')).toBe('true');
    await key('ArrowUp');
    await key('ArrowUp');
    expect(input()?.getAttribute('aria-activedescendant')).toBe(
      options()[1].id
    );

    await key('Enter');

    expect(navigate).toHaveBeenCalledWith('/projects');
    await vi.waitFor(() => expect(input()).toBeNull());
    expect(TestBed.inject(CommandBarService).isOpen()).toBe(false);
  });

  it('runs an action when it is clicked', async () => {
    const { input, options, open, type } = await setup();
    await open();
    await type('theme');

    options()[0].click();

    expect(runTheme).toHaveBeenCalled();
    await vi.waitFor(() => expect(input()).toBeNull());
  });

  it('keeps the results while the next search runs', async () => {
    const { input, options, open, type } = await setup();
    await open();
    await type('p');
    const titles = () =>
      options().map(option =>
        option.querySelector('vx-command-highlight')?.textContent?.trim()
      );
    expect(titles()).toEqual(['Persons', 'Projects']);

    let resolve: (results: CommandItem[]) => void = () => undefined;
    search.mockReturnValueOnce(new Promise(done => (resolve = done)));
    const field = input() as HTMLInputElement;
    field.value = 'pr';
    field.dispatchEvent(new Event('input'));
    await vi.waitFor(() =>
      expect(search).toHaveBeenLastCalledWith({ query: 'pr' })
    );
    expect(titles()).toEqual(['Persons', 'Projects']);

    resolve([items[1]]);
    await vi.waitFor(() => expect(titles()).toEqual(['Projects']));
  });

  it('reports failed searches and empty results', async () => {
    const { open, type } = await setup();
    await open();

    await type('nothing');
    expect(
      document.querySelector('[data-test="empty"]')?.textContent
    ).toContain('No results for “nothing”');

    search.mockRejectedValueOnce(new Error('offline'));
    await type('again');
    await vi.waitFor(() =>
      expect(document.querySelector('[data-test="error"]')).not.toBeNull()
    );
  });

  it('is toggled by the button, which reflects the state', async () => {
    const { fixture, input } = await setup();
    const button = document.querySelector(
      'vx-command-bar-button button'
    ) as HTMLButtonElement;
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.getAttribute('aria-keyshortcuts')).toMatch(/\+K$/);

    button.click();
    await vi.waitFor(() => expect(input()).not.toBeNull());
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('true');

    TestBed.inject(CommandBarService).close();
    await vi.waitFor(() => expect(input()).toBeNull());
  });
});
