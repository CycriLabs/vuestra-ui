import { TestBed } from '@angular/core/testing';
import { AppearanceService } from '@vuestra/styles';
import { DocsActionsMode, DocsCommandClient } from './docs-command-client';

describe('DocsCommandClient', () => {
  const appearance = {
    toggleDarkMode: vi.fn(),
    setTheme: vi.fn(),
    themes: [{ name: 'ocean', displayName: 'Ocean' }],
  };

  function create() {
    TestBed.configureTestingModule({
      providers: [{ provide: AppearanceService, useValue: appearance }],
    });
    return TestBed.runInInjectionContext(() => new DocsCommandClient());
  }

  it('finds the docs pages and ranks title matches first', async () => {
    const client = create();

    const results = await client.search({ query: 'select' });

    expect(results[0]).toMatchObject({
      title: 'Select',
      group: 'Data Input',
      url: '/documentation/select',
    });
    // the start of the title, the title, then the description; not the
    // whole list, so that new pages don't break the test
    const titles = results.map(item => item.title);
    expect(titles.slice(0, 2)).toEqual(['Select', 'Select Button']);
    expect(titles.indexOf('Collection Select')).toBeLessThan(
      titles.indexOf('Radio Group')
    );
  });

  it('needs every word to match', async () => {
    const client = create();

    const results = await client.search({ query: 'theme generator' });

    expect(results.map(item => item.url)).toEqual(['/theme-generator']);
  });

  it('offers actions to change the appearance', async () => {
    const client = create();

    const [darkMode] = await client.search({ query: 'dark mode' });
    darkMode.run?.();
    const [theme] = await client.search({ query: 'ocean' });
    theme.run?.();

    expect(appearance.toggleDarkMode).toHaveBeenCalled();
    expect(appearance.setTheme).toHaveBeenCalledWith('ocean');
  });

  it('lists the actions in the actions mode right away', async () => {
    create();
    const mode = TestBed.runInInjectionContext(() => new DocsActionsMode());

    const all = await mode.search({ query: '' });
    const filtered = await mode.search({ query: 'ocean' });

    expect(mode.minLength).toBe(0);
    expect(all.map(item => item.id)).toEqual([
      'action:dark-mode',
      'action:theme:ocean',
    ]);
    expect(filtered.map(item => item.id)).toEqual(['action:theme:ocean']);
  });
});
