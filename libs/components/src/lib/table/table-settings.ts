import { inject, InjectionToken, Service } from '@angular/core';
import { Observable, of } from 'rxjs';

/** The columns a user chose for a table. */
export interface TableColumnSettings {
  /** Ids of the columns that can be chosen, in the chosen order. */
  readonly order: readonly string[];
  /** Ids of the shown columns among them. */
  readonly visible: readonly string[];
}

/**
 * Keeps the columns users chose per table. Provide another implementation,
 * e.g. one that keeps them on the server, to replace the default one, which
 * keeps them in the local storage of the browser.
 *
 * @example
 * { provide: TableSettingsStorage, useClass: ServerTableSettingsStorage }
 */
@Service({ factory: () => new LocalTableSettingsStorage() })
export abstract class TableSettingsStorage {
  /** The settings of the table; `null` without settings. */
  abstract load(tableId: string): Observable<TableColumnSettings | null>;
  /** Keeps the settings of the table; `null` removes them. */
  abstract save(
    tableId: string,
    settings: TableColumnSettings | null
  ): Observable<void>;
}

/**
 * The user whose settings are kept, e.g. the id of the signed in user; read
 * on every access. The settings are shared by all users of the browser by
 * default.
 *
 * @example
 * {
 *   provide: TABLE_SETTINGS_USER,
 *   useFactory: () => {
 *     const auth = inject(AuthService);
 *     return () => auth.user()?.id ?? '';
 *   },
 * }
 */
export const TABLE_SETTINGS_USER = new InjectionToken<() => string>(
  'TABLE_SETTINGS_USER',
  { providedIn: 'root', factory: () => () => '' }
);

const STORAGE_KEY = 'vx-table';

/** Keeps the settings in the local storage, per user and table. */
export class LocalTableSettingsStorage extends TableSettingsStorage {
  private readonly user = inject(TABLE_SETTINGS_USER);

  load(tableId: string): Observable<TableColumnSettings | null> {
    try {
      const raw = localStorage.getItem(this.key(tableId));
      return of(raw ? toSettings(JSON.parse(raw)) : null);
    } catch {
      // no storage, e.g. blocked by the browser, or a value of another shape
      return of(null);
    }
  }

  save(
    tableId: string,
    settings: TableColumnSettings | null
  ): Observable<void> {
    try {
      if (settings) {
        localStorage.setItem(this.key(tableId), JSON.stringify(settings));
      } else {
        localStorage.removeItem(this.key(tableId));
      }
    } catch {
      // the settings then last until the page is left
    }
    return of(undefined);
  }

  private key(tableId: string): string {
    const user = this.user();
    return user
      ? `${STORAGE_KEY}.${user}.${tableId}`
      : `${STORAGE_KEY}.${tableId}`;
  }
}

/** The settings of a stored value; `null` for values of another shape. */
function toSettings(value: unknown): TableColumnSettings | null {
  const ids = (list: unknown): list is string[] =>
    Array.isArray(list) && list.every(id => typeof id === 'string');
  const { order, visible } = (value ?? {}) as Record<string, unknown>;
  return ids(order) && ids(visible) ? { order, visible } : null;
}
