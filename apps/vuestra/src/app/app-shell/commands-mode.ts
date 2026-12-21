import { inject } from '@angular/core';
import {
  COMMAND_MODE,
  CommandItem,
  CommandMode,
  CommandQuery,
  CommandRegistry,
  filterCommands,
  translateCommandText,
} from '@vuestra/components/command-bar';
import { TranslocoService } from '@vuestra/core/i18n';

/**
 * The `>` mode: the commands of the app and the current view, listed right
 * away and filtered while typing.
 */
export class CommandsMode implements CommandMode {
  private readonly registry = inject(CommandRegistry);
  private readonly transloco = inject(TranslocoService);

  readonly prefix = COMMAND_MODE.commands;
  readonly label = 'commandBar.modes.commands.label';
  readonly description = 'commandBar.modes.commands.description';
  readonly placeholder = 'commandBar.modes.commands.placeholder';
  readonly icon = 'bolt';
  readonly minLength = 0;
  readonly debounceMs = 0;

  search({ query }: CommandQuery): Promise<CommandItem[]> {
    return Promise.resolve(
      filterCommands(this.registry.items(this.prefix), query, text =>
        translateCommandText(this.transloco, text)
      )
    );
  }
}
