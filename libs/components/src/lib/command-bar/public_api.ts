export { CommandBar } from './command-bar';
export { CommandBarButton } from './command-bar-button';
export { CommandBarService } from './command-bar.service';
export { COMMAND_HELP_PREFIX, COMMAND_MODE } from './command-help';
// `CommandDialog` is not exported: `CommandBar` loads it on demand, an export
// would add it to the initial bundle.
export {
  CommandRegistry,
  filterCommands,
  registerCommands,
  type CommandRegistration,
} from './command-registry';
export { CommandTextPipe, translateCommandText } from './command-text';
export { COMMAND_BAR_KEY, isApplePlatform } from './keys';
export type { CommandItem, CommandMode, CommandQuery } from './models';
export {
  COMMAND_CLIENT,
  COMMAND_MODES,
  provideCommandMode,
  type CommandClient,
} from './providers';
