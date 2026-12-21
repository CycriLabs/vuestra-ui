/**
 * An entry of the command bar: either a link (`url`) or an action (`run`).
 * `title`, `description`, `group` and `keywords` are translated if they are
 * translation keys, and shown as they are otherwise, e.g. a project title.
 */
export interface CommandItem {
  id: string;
  title: string;
  description?: string;
  /** Name of a `vx-icon`. */
  icon?: string;
  /** Heading of the section the item is listed in. */
  group?: string;
  /**
   * More words the item is found by, e.g. `dark mode` for a theme; may be
   * translation keys.
   */
  keywords?: string[];
  /** Shown as a key at the end of the row, e.g. the prefix of a mode. */
  shortcut?: string;
  /** Navigates to the URL when picked. */
  url?: string;
  /** Runs when picked, e.g. to switch the theme. */
  run?: () => void;
}

export interface CommandQuery {
  /**
   * The trimmed text typed into the search field, without the prefix of the
   * mode. Never empty in the default mode; in a mode it is at least as long as
   * the mode's `minLength`.
   */
  query: string;
}

/**
 * A mode of the command bar, entered by typing its prefix as the first
 * character, e.g. `>` for commands. `label`, `description` and `placeholder`
 * are translated if they are translation keys.
 */
export interface CommandMode {
  /** The character that enters the mode, e.g. `>`. */
  prefix: string;
  /** Shown in front of the search field while the mode is active. */
  label: string;
  /** Explains the mode in the help (`?`) and while nothing is typed. */
  description?: string;
  /** Placeholder of the search field while the mode is active. */
  placeholder?: string;
  /** Name of a `vx-icon`, shown in the help. */
  icon?: string;
  /**
   * Searches start at this many characters; 0 searches right away, e.g. to
   * list all commands. Defaults to 1.
   */
  minLength?: number;
  /** Waits this long after typing before searching; defaults to 150 ms. */
  debounceMs?: number;
  search(query: CommandQuery): Promise<CommandItem[]>;
}
