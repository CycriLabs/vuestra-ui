/**
 * An entry of the command bar: either a link (`url`) or an action (`run`).
 * `title`, `description` and `group` may be translation keys.
 */
export interface CommandItem {
  id: string;
  title: string;
  description?: string;
  /** Name of a `vx-icon`. */
  icon?: string;
  /** Heading of the section the item is listed in. */
  group?: string;
  /** Navigates to the URL when picked. */
  url?: string;
  /** Runs when picked, e.g. to switch the theme. */
  run?: () => void;
}

export interface CommandQuery {
  /** The trimmed text typed into the search field; never empty. */
  query: string;
}
