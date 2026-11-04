import { Service, signal } from '@angular/core';

/**
 * Opens and closes the command bar, e.g. from a custom trigger. The dialog
 * itself is rendered by `vx-command-bar`.
 */
@Service()
export class CommandBarService {
  private readonly _isOpen = signal(false);

  readonly isOpen = this._isOpen.asReadonly();

  open(): void {
    this._isOpen.set(true);
  }

  close(): void {
    this._isOpen.set(false);
  }

  toggle(): void {
    this._isOpen.update(isOpen => !isOpen);
  }
}
