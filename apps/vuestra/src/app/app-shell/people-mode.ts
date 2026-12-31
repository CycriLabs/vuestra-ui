import { inject, Injector } from '@angular/core';
import {
  COMMAND_MODE,
  CommandItem,
  CommandMode,
  CommandQuery,
} from '@vuestra/components/command-bar';
import { ENTITY_SEARCH_DEBOUNCE_MS } from './entity-search';

/**
 * The `@` mode: the active organizations of the current person and their
 * employees. The search is loaded on first use, to keep it out of the initial
 * bundle.
 */
export class PeopleMode implements CommandMode {
  private readonly injector = inject(Injector);

  readonly prefix = COMMAND_MODE.people;
  readonly label = 'commandBar.modes.people.label';
  readonly description = 'commandBar.modes.people.description';
  readonly placeholder = 'commandBar.modes.people.placeholder';
  readonly icon = 'group';
  readonly minLength = 2;
  readonly debounceMs = ENTITY_SEARCH_DEBOUNCE_MS;

  async search(query: CommandQuery): Promise<CommandItem[]> {
    const { PeopleSearch } = await import('./people-search');
    return this.injector.get(PeopleSearch).search(query);
  }
}
