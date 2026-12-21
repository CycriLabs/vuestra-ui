import { CommandItem, CommandMode } from './models';

/** The prefix of the help, which lists the modes. */
export const COMMAND_HELP_PREFIX = '?';

/**
 * The prefixes of the usual modes, so that features can register entries for
 * a mode the app provides, e.g. `registerCommands({ mode: COMMAND_MODE.commands })`.
 */
export const COMMAND_MODE = {
  /** Actions, e.g. switching the theme. */
  commands: '>',
  /** Records such as projects and issues. */
  search: '#',
  /** Organizations and people. */
  people: '@',
} as const;

const HELP_ITEM_ID = 'vx-command-mode:';

/**
 * The help mode: lists the modes, filtered by their label or prefix. Picking
 * an item enters its mode, see {@link modeOfHelpItem}.
 */
export function createHelpMode(
  modes: CommandMode[],
  translate: (key: string) => string
): CommandMode {
  return {
    prefix: COMMAND_HELP_PREFIX,
    label: 'commandBar.help.label',
    description: 'commandBar.help.description',
    placeholder: 'commandBar.help.placeholder',
    minLength: 0,
    debounceMs: 0,
    search: ({ query }) => {
      const text = query.toLowerCase();
      return Promise.resolve(
        modes
          .map(
            (mode): CommandItem => ({
              id: `${HELP_ITEM_ID}${mode.prefix}`,
              title: mode.label,
              description: mode.description,
              icon: mode.icon ?? 'keyboard_command_key',
              group: 'commandBar.help.group',
              shortcut: mode.prefix,
            })
          )
          .filter(
            item =>
              !text ||
              item.shortcut === text ||
              translate(item.title).toLowerCase().includes(text)
          )
      );
    },
  };
}

/** The mode a help item stands for; undefined for any other item. */
export function modeOfHelpItem(
  item: CommandItem,
  modes: CommandMode[]
): CommandMode | undefined {
  return modes.find(({ prefix }) => item.id === `${HELP_ITEM_ID}${prefix}`);
}
