import { inject } from '@angular/core';
import type { Route } from '@angular/router';
import {
  CommandClient,
  CommandItem,
  CommandMode,
  CommandQuery,
} from '@vuestra/components/command-bar';
import { AppearanceService } from '@vuestra/styles';
import {
  chartRoutes,
  componentGroups,
  generalRoutes,
  proRoutes,
} from '../../documentation-shell/routes';

const PAGES: CommandItem[] = [
  { id: 'page:home', title: 'Home', url: '/' },
  {
    id: 'page:blocks',
    title: 'Blocks',
    description: 'Larger building blocks composed of multiple components.',
    url: '/blocks',
  },
  {
    id: 'page:theme-generator',
    title: 'Theme Generator',
    description: 'Create a theme and export it as a preset.',
    url: '/theme-generator',
  },
].map(item => ({ ...item, group: 'Pages', icon: 'web' }));

function docsItems(
  routes: Route[],
  group: string,
  icon: string
): CommandItem[] {
  return routes.map(route => ({
    id: `docs:${route.path}`,
    title: String(route.title ?? route.path),
    description: route.data?.['description'] as string | undefined,
    group,
    icon,
    url: `/documentation/${route.path}`,
  }));
}

/** Actions that change the appearance of the docs. */
function actionItems(appearance: AppearanceService): CommandItem[] {
  return [
    {
      id: 'action:dark-mode',
      title: 'Toggle dark mode',
      description: 'Switch between the light and the dark color scheme.',
      group: 'Actions',
      icon: 'dark_mode',
      run: () => appearance.toggleDarkMode(),
    },
    ...appearance.themes.map(theme => ({
      id: `action:theme:${theme.name}`,
      title: `Use the ${theme.displayName} theme`,
      group: 'Actions',
      icon: 'palette',
      run: () => appearance.setTheme(theme.name),
    })),
  ];
}

/** How well the item matches the words of the query; 0 means not at all. */
function score(item: CommandItem, words: string[]): number {
  const title = item.title.toLowerCase();
  const text = `${title} ${item.description ?? ''} ${item.group ?? ''}`
    .toLowerCase()
    .trim();
  if (!words.every(word => text.includes(word))) {
    return 0;
  }
  const [first] = words;
  if (title.startsWith(first)) {
    return 3;
  }
  return words.every(word => title.includes(word)) ? 2 : 1;
}

/**
 * Searches the pages and docs of Horizons in the browser, plus actions to
 * change the appearance. Results are ranked by where the words match: start
 * of the title, title, then description and group.
 */
export class DocsCommandClient implements CommandClient {
  private readonly appearance = inject(AppearanceService);

  private readonly items: CommandItem[] = [
    ...PAGES,
    ...docsItems(generalRoutes, 'Guides', 'menu_book'),
    ...componentGroups.flatMap(group =>
      docsItems(group.routes, group.title, 'widgets')
    ),
    ...docsItems(chartRoutes, 'Charts', 'bar_chart'),
    ...docsItems(proRoutes, 'Pro', 'workspace_premium'),
    ...actionItems(this.appearance),
  ];

  search({ query }: CommandQuery): Promise<CommandItem[]> {
    return Promise.resolve(rank(this.items, query));
  }
}

/**
 * The `>` mode: lists the actions right away and filters them while typing.
 */
export class DocsActionsMode implements CommandMode {
  readonly prefix = '>';
  readonly label = 'Actions';
  readonly description = 'Change the appearance of the docs';
  readonly placeholder = 'Search actions';
  readonly icon = 'bolt';
  readonly minLength = 0;
  readonly debounceMs = 0;

  private readonly items = actionItems(inject(AppearanceService));

  search({ query }: CommandQuery): Promise<CommandItem[]> {
    return Promise.resolve(rank(this.items, query));
  }
}

/** The items matching all words of the query, best matches first. */
function rank(items: CommandItem[], query: string): CommandItem[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return (
    items
      .map(item => ({ item, score: score(item, words) }))
      .filter(result => result.score > 0)
      // stable, so items of the same score keep the order of the docs
      .sort((a, b) => b.score - a.score)
      .map(result => result.item)
  );
}
