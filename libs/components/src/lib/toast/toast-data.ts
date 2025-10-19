export interface ToastData {
  message: string;
  title?: string;
  duration?: number;
  params?: Record<string, unknown>;
}
