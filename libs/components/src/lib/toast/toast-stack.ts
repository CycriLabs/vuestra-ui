import { Injectable, signal } from '@angular/core';
import { ToastEntry, ToastRef } from './toast-data';

/**
 * Holds the currently displayed toasts. Internal to the toast component,
 * use the `ToastService` to show toasts.
 */
@Injectable({ providedIn: 'root' })
export class ToastStack {
  private readonly activeToasts = signal<ToastEntry[]>([]);
  private nextToastId = 0;

  readonly toasts = this.activeToasts.asReadonly();

  add(toast: Omit<ToastEntry, 'toastId'>): ToastRef {
    const entry: ToastEntry = { ...toast, toastId: this.nextToastId++ };
    this.activeToasts.update(toasts => [...toasts, entry]);

    return {
      toastId: entry.toastId,
      dismiss: () => this.remove(entry.toastId),
    };
  }

  remove(toastId: number): void {
    this.activeToasts.update(toasts =>
      toasts.filter(toast => toast.toastId !== toastId)
    );
  }
}
