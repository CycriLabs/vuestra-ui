import { DestroyRef, inject, Service, signal } from '@angular/core';
import { CommandItem } from './models';

/** Entries a view adds to the command bar while it is shown. */
export interface CommandRegistration {
  /**
   * The prefix of the mode the entries belong to, e.g. `>`; without, they
   * belong to the default mode.
   */
  mode?: string;
  /**
   * Heading of the entries, e.g. the name of the project; items with their own
   * `group` keep it. May be a translation key.
   */
  group?: string;
  /** The entries; read in a reactive context, so it may use signals. */
  items: () => CommandItem[];
}

/**
 * The entries views add to the command bar. Modes and clients read them with
 * {@link CommandRegistry.items}; views add them with {@link registerCommands}.
 */
@Service()
export class CommandRegistry {
  private readonly registrations = signal<CommandRegistration[]>([]);

  /** Adds the entries; the returned function removes them again. */
  register(registration: CommandRegistration): () => void {
    this.registrations.update(registrations => [
      ...registrations,
      registration,
    ]);
    return () =>
      this.registrations.update(registrations =>
        registrations.filter(other => other !== registration)
      );
  }

  /**
   * The entries of the mode with the prefix (the default mode without),
   * those registered last first, i.e. the current view before the app.
   */
  items(mode?: string): CommandItem[] {
    return this.registrations()
      .filter(registration => registration.mode === mode)
      .reverse()
      .flatMap(({ group, items }) =>
        items().map(item => ({ ...item, group: item.group ?? group }))
      );
  }
}

/**
 * Adds entries to the command bar while the calling component, directive or
 * service exists. Must be called in an injection context.
 *
 * @example
 * ```ts
 * registerCommands({
 *   group: 'Project',
 *   items: () => [{ id: 'project:issues', title: 'Issues', url: 'issues' }],
 * });
 * ```
 */
export function registerCommands(registration: CommandRegistration): void {
  const unregister = inject(CommandRegistry).register(registration);
  inject(DestroyRef).onDestroy(unregister);
}

/**
 * The items whose title, description or keywords contain the query, case
 * ignored. `translate` resolves translation keys.
 */
export function filterCommands(
  items: CommandItem[],
  query: string,
  translate: (key: string) => string
): CommandItem[] {
  const text = query.trim().toLowerCase();
  if (!text) {
    return items;
  }
  return items.filter(item =>
    [item.title, item.description ?? '', ...(item.keywords ?? [])].some(value =>
      translate(value).toLowerCase().includes(text)
    )
  );
}
