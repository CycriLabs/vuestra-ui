import { inject, Injectable } from '@angular/core';
import { Logger } from '@eam-js/core/logging';
import { WINDOW } from '../window.providers';
import { ENCODER } from './encoder.providers';

@Injectable({ providedIn: 'root' })
export class LocalStorageService {
  private readonly logger = inject(Logger);
  private readonly encoder = inject(ENCODER);
  private readonly window = inject(WINDOW);

  private readonly storage: Storage;

  constructor() {
    try {
      this.storage = this.window.localStorage;
    } catch {
      // When cookies are disabled in the browser, even trying to access
      // `window.localStorage` throws an error. Use a no-op storage.
      this.storage = {
        length: 0,
        clear: () => undefined,
        getItem: () => null,
        key: () => null,
        removeItem: () => undefined,
        setItem: () => undefined,
      };
    }
  }

  setSavedState<T>(state: T, storageKey: string, encode = false): void {
    const value = JSON.stringify(state);
    this.storage.setItem(
      storageKey,
      encode ? this.encoder.encode(value) : value
    );
  }

  getSavedState<T>(storageKey: string, decode = false): T | null {
    const item = this.storage.getItem(storageKey);
    try {
      return item
        ? JSON.parse(decode ? this.encoder.decode(item) : item || 'null')
        : null;
    } catch (err: unknown) {
      this.logger.error(
        `Could no parse local storage key '${storageKey}' with value '${item}'.`,
        (err as Error).stack
      );
    }
    return null;
  }

  removeSavedState(storageKey: string): void {
    this.storage.removeItem(storageKey);
  }
}
