import { inject, Injector } from '@angular/core';
import {
  COMMAND_MODE,
  CommandItem,
  CommandMode,
  CommandQuery,
} from '@vuestra/components/command-bar';
import { ENTITY_SEARCH_DEBOUNCE_MS } from './entity-search';

/**
 * The `#` mode: projects by title and issues by title or key. The search is
 * loaded on first use, to keep it out of the initial bundle.
 */
export class SearchMode implements CommandMode {
  private readonly injector = inject(Injector);

  readonly prefix = COMMAND_MODE.search;
  readonly label = 'commandBar.modes.search.label';
  readonly description = 'commandBar.modes.search.description';
  readonly placeholder = 'commandBar.modes.search.placeholder';
  readonly icon = 'search';
  readonly minLength = 2;
  readonly debounceMs = ENTITY_SEARCH_DEBOUNCE_MS;

  async search(query: CommandQuery): Promise<CommandItem[]> {
    const { ProjectsSearch } = await import('./projects-search');
    return this.injector.get(ProjectsSearch).search(query);
  }
}
