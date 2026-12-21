import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { CommandBar } from './command-bar';
import { CommandBarButton } from './command-bar-button';
import { CommandBarService } from './command-bar.service';
import { CommandItem, CommandMode, CommandQuery } from './models';
import { COMMAND_CLIENT, CommandClient, provideCommandMode } from './providers';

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

const searchCommands = vi.fn<CommandMode['search']>();
const searchEntities = vi.fn<CommandMode['search']>();

class CommandsMode implements CommandMode {
  readonly prefix = '>';
  readonly label = 'Commands';
  readonly description = 'Run a command';
  readonly icon = 'bolt';
  readonly minLength = 0;
  search(query: CommandQuery) {
    return searchCommands(query);
  }
}

class EntitiesMode implements CommandMode {
  readonly prefix = '#';
  readonly label = 'Search';
  readonly minLength = 2;
  readonly debounceMs = 0;
  search(query: CommandQuery) {
    return searchEntities(query);
  }
}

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
    searchCommands.mockReset().mockResolvedValue([items[2]]);
    searchEntities.mockReset().mockResolvedValue([items[1]]);
  });

  afterEach(() => {
    TestBed.inject(CommandBarService).close();
    document.body.innerHTML = '';
  });

  async function setup({ modes = true } = {}) {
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
                minLength: 'Type at least {{count}} characters',
                help: { label: 'Help', group: 'Modes' },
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
        modes ? [provideCommandMode(CommandsMode)] : [],
        modes ? [provideCommandMode(EntitiesMode)] : [],
      ],
    });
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
    /** Types without waiting for the default search. */
    const enter = async (text: string) => {
      const field = input() as HTMLInputElement;
      field.value = text;
      field.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    const mode = () =>
      document.querySelector('[data-test="command-mode"]')?.textContent?.trim();
    return { fixture, input, options, open, type, key, enter, mode };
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

  describe('modes', () => {
    const titles = (options: HTMLElement[]) =>
      options.map(option =>
        option.querySelector('vx-command-highlight')?.textContent?.trim()
      );

    it('enters a mode with its prefix and searches right away with a minimum length of 0', async () => {
      const { input, options, open, enter, mode } = await setup();
      await open();

      await enter('>');

      expect(mode()).toBe('Commands');
      expect(input()?.value).toBe('');
      expect(input()?.getAttribute('aria-describedby')).toBe(
        document.querySelector('[data-test="command-mode"]')?.id
      );
      await vi.waitFor(() =>
        expect(titles(options())).toEqual(['Switch theme'])
      );
      expect(searchCommands).toHaveBeenLastCalledWith({ query: '' });
      expect(search).not.toHaveBeenCalled();
    });

    it('keeps the text after the prefix as the query', async () => {
      const { input, open, enter, mode } = await setup();
      await open();

      await enter('>theme');

      expect(mode()).toBe('Commands');
      expect(input()?.value).toBe('theme');
      await vi.waitFor(() =>
        expect(searchCommands).toHaveBeenLastCalledWith({ query: 'theme' })
      );
    });

    it('leaves the mode with Backspace in the empty field', async () => {
      const { input, open, enter, key, mode } = await setup();
      await open();
      await enter('>t');

      await key('Backspace');
      expect(mode()).toBe('Commands');

      await enter('');
      await key('Backspace');
      expect(mode()).toBeUndefined();
      expect(input()?.getAttribute('aria-describedby')).toBeNull();
    });

    it('treats a prefix after the first character as text', async () => {
      const { open, type, mode } = await setup();
      await open();

      await type('a>');

      expect(mode()).toBeUndefined();
      expect(search).toHaveBeenLastCalledWith({ query: 'a>' });
    });

    it('waits for the minimum length of a mode', async () => {
      const { open, enter, options } = await setup();
      await open();

      await enter('#p');
      expect(
        document.querySelector('[data-test="hint"]')?.textContent
      ).toContain('Type at least 2 characters');
      expect(searchEntities).not.toHaveBeenCalled();

      await enter('pr');
      await vi.waitFor(() => expect(titles(options())).toEqual(['Projects']));
      expect(searchEntities).toHaveBeenLastCalledWith({ query: 'pr' });
    });

    it('lists the modes with ? and enters the picked one', async () => {
      const { input, options, open, enter, mode } = await setup();
      await open();

      await enter('?');
      await vi.waitFor(() =>
        expect(titles(options())).toEqual(['Commands', 'Search'])
      );
      expect(
        options().map(option => option.querySelector('vx-kbd')?.textContent)
      ).toEqual(['>', '#']);

      options()[1].click();
      await vi.waitFor(() => expect(mode()).toBe('Search'));
      expect(input()).not.toBeNull();
      expect(document.activeElement).toBe(input());
    });

    it('filters the modes in the help', async () => {
      const { options, open, enter } = await setup();
      await open();

      await enter('?comm');

      await vi.waitFor(() => expect(titles(options())).toEqual(['Commands']));
    });

    it('clears the mode with the query', async () => {
      const { input, open, enter, mode } = await setup();
      await open();
      await enter('>theme');

      document
        .querySelector<HTMLButtonElement>(
          'button[aria-label="Clear the search"]'
        )
        ?.click();
      await vi.waitFor(() => expect(mode()).toBeUndefined());
      expect(input()?.value).toBe('');
    });

    it('has no help without modes', async () => {
      const { open, type, mode } = await setup({ modes: false });
      await open();

      await type('?');

      expect(mode()).toBeUndefined();
      expect(search).toHaveBeenLastCalledWith({ query: '?' });
      expect(document.querySelector('[data-test="help-hint"]')).toBeNull();
    });
  });
});
