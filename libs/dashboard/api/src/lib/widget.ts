export interface CreateWidgetDto {
  type: string;
  x: number;
  y: number;
  w: number;
  h: number;
  config?: Record<string, unknown>;
}

export interface UpdateWidgetDto {
  /** Left out for a new widget. */
  id?: string;
  type: string;
  x: number;
  y: number;
  w: number;
  h: number;
  config?: Record<string, unknown>;
}

export interface WidgetDto {
  id: string;
  type: string;
  x: number;
  y: number;
  w: number;
  h: number;
  config?: Record<string, unknown> | null;
  creator: string;
  createdAt: string;
  updatedAt: string;
}
