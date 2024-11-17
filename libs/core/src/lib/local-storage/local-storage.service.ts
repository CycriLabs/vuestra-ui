import { Inject, Injectable } from '@angular/core';
import { Logger } from '@eam-js/core/logging';
import { WINDOW_TOKEN } from '../window';
import { ENCODER_TOKEN, type Encoder } from './encoder';

@Injectable({ providedIn: 'root' })
export class LocalStorageService {
  private readonly storage: Storage;

  constructor(
    private readonly logger: Logger,
    @Inject(ENCODER_TOKEN) private readonly encoder: Encoder,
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
