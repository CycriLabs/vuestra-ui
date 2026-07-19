export type ToastType = 'error' | 'info' | 'success' | 'warning';

export interface ToastData {
  message: string;
  title?: string;
  duration?: number;
  params?: Record<string, unknown>;
}

/**
 * Reference to a displayed toast that allows dismissing it programmatically.
 */
export interface ToastRef {
  /**
   * The unique id of the toast.
   */
  readonly toastId: number;
  /**
   * Dismisses the toast immediately.
   */
  dismiss(): void;
}

/**
 * A toast as it is held in the toast stack, with the translated texts.
 */
export interface ToastEntry {
  readonly toastId: number;
  readonly type: ToastType;
  readonly title: string;
  readonly message: string;
  readonly duration: number;
}
