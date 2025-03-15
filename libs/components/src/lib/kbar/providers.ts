import { InjectionToken, signal } from '@angular/core';
import { SearchParams, SearchResult } from './models';

export const IS_SEARCH_DIALOG_OPEN = new InjectionToken(
  '[@eam-js/components/command-bar] Dialog Open',
  {
    providedIn: 'root',
    factory: () => signal(false),
  }
);

export const COMMAND_CLIENT = new InjectionToken<CommandClient>(
  '[@eam-js/components/command-bar] Command Client'
);

export interface CommandClient {
  search(params: SearchParams): Promise<SearchResult[]>;
}
