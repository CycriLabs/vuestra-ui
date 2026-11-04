import { Component, inject } from '@angular/core';
import { Toast } from './toast';
import { ToastEntry } from './toast-data';
import { ToastStack } from './toast-stack';

/**
 * Renders the toast stack in the top right corner of the viewport. Created
 * and attached to the document body by the `ToastService`.
 */
@Component({
  selector: 'vx-toast-container',
  imports: [Toast],
  template: `
    @for (toast of toasts(); track toast.toastId) {
      <vx-toast [toast]="toast" (closed)="dismiss(toast)" />
    }
  `,
  host: {
    // carries the component tokens for the toasts
    class:
      'vx-toast pointer-events-none fixed top-4 right-4 z-[9999] flex w-(--toast-width) max-w-[calc(100vw-2rem)] flex-col gap-(--toast-gap)',
  },
})
export class ToastContainer {
  private readonly toastStack = inject(ToastStack);

  protected readonly toasts = this.toastStack.toasts;

  protected dismiss(toast: ToastEntry): void {
    this.toastStack.remove(toast.toastId);
  }
}
