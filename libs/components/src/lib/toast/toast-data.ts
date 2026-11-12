export type ToastType = 'error' | 'info' | 'success' | 'warning';

/**
 * A button in a toast, e.g. to open what the toast is about. Running it
 * dismisses the toast.
 */
export interface ToastAction {
  /** Translated with the params of the toast. */
  label: string;
  run: () => void;
}

export interface ToastData {
  message: string;
  title?: string;
  duration?: number;
  params?: Record<string, unknown>;
  action?: ToastAction;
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
  readonly action?: ToastAction;
}
