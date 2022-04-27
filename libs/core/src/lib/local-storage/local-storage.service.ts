import { Inject, Injectable } from '@angular/core';
import { Logger } from '@eam-js/common/logging';
import { WINDOW_TOKEN } from '../window';

@Injectable({ providedIn: 'root' })
export class LocalStorageService {
  private readonly storage: Storage;

  constructor(
    private readonly logger: Logger,
    @Inject(WINDOW_TOKEN) window: Window
  ) {
    try {
      this.storage = window.localStorage;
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

  setSavedState<T>(state: T, storageKey: string): void {
    this.storage.setItem(storageKey, JSON.stringify(state));
  }

  getSavedState<T>(storageKey: string): T | null {
    const item = this.storage.getItem(storageKey);
    try {
      return item ? JSON.parse(item) : null;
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
