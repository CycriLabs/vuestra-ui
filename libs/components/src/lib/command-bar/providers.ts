import { InjectionToken } from '@angular/core';
import { CommandItem, CommandQuery } from './models';

/** Finds the items for a query; provide it next to `vx-command-bar`. */
export interface CommandClient {
  search(query: CommandQuery): Promise<CommandItem[]>;
}

export const COMMAND_CLIENT = new InjectionToken<CommandClient>(
  '[@vuestra/components/command-bar] Command Client'
);
