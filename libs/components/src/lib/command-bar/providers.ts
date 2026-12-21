import { InjectionToken, Provider, Type } from '@angular/core';
import { CommandItem, CommandMode, CommandQuery } from './models';

/**
 * Finds the items of the default mode (no prefix) for a query; provide it
 * next to `vx-command-bar`.
 */
export interface CommandClient {
  search(query: CommandQuery): Promise<CommandItem[]>;
}

export const COMMAND_CLIENT = new InjectionToken<CommandClient>(
  '[@vuestra/components/command-bar] Command Client'
);

/** The modes of the command bar; register them with {@link provideCommandMode}. */
export const COMMAND_MODES = new InjectionToken<CommandMode[]>(
  '[@vuestra/components/command-bar] Command Modes'
);

/**
 * Registers a mode of the command bar, next to `vx-command-bar`. With at least
 * one mode, `?` lists the modes.
 */
export function provideCommandMode(mode: Type<CommandMode>): Provider {
  return { provide: COMMAND_MODES, useClass: mode, multi: true };
}
