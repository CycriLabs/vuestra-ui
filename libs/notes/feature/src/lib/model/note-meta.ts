import { NoteType } from '@vuestra/notes/api';

export const NOTE_TYPE_ICONS: Record<NoteType, string> = {
  PAGE: 'description',
  CANVAS: 'gesture',
  RESEARCH: 'travel_explore',
  PDF: 'picture_as_pdf',
};

export function typeIcon(type: NoteType | null | undefined): string {
  return NOTE_TYPE_ICONS[type ?? 'PAGE'];
}

/** i18n key suffix of a note type, e.g. `type.page`. */
export function typeKey(type: NoteType | null | undefined): string {
  return `type.${(type ?? 'PAGE').toLowerCase()}`;
}

export interface ExpiryOption {
  key: string;
  hours: number;
}

/** Lifetimes offered for scratch notes. */
export const EXPIRY_OPTIONS: ExpiryOption[] = [
  { key: 'expiry.hour', hours: 1 },
  { key: 'expiry.day', hours: 24 },
  { key: 'expiry.week', hours: 24 * 7 },
  { key: 'expiry.month', hours: 24 * 30 },
];

export const DEFAULT_SCRATCH_HOURS = 24;

/**
 * Local date time without zone, matching the backend's `LocalDateTime`
 * serialization.
 */
export function toLocalDateTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
}

export function expiresIn(hours: number, now = new Date()): string {
  return toLocalDateTime(new Date(now.getTime() + hours * 3_600_000));
}

export function parseDate(value: string | null | undefined): Date | null {
  if (!value) {
    return null;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export type RelativeUnit =
  | 'minute'
  | 'hour'
  | 'day'
  | 'week'
  | 'month'
  | 'year';

/**
 * Rough distance to `date` for compact displays like "3h" or "in 2d".
 */
export function relativeTime(
  date: Date,
  locale: string,
  now = new Date()
): string {
  const seconds = (date.getTime() - now.getTime()) / 1000;
  const abs = Math.abs(seconds);
  const format = new Intl.RelativeTimeFormat(locale, {
    numeric: 'auto',
    style: 'short',
  });
  const steps: [RelativeUnit, number][] = [
    ['year', 31_536_000],
    ['month', 2_592_000],
    ['week', 604_800],
    ['day', 86_400],
    ['hour', 3_600],
    ['minute', 60],
  ];
  for (const [unit, size] of steps) {
    if (abs >= size) {
      return format.format(Math.round(seconds / size), unit);
    }
  }
  return format.format(0, 'minute');
}

/** Normalizes tags the same way the backend does. */
export function normalizeTag(tag: string): string {
  return tag.trim().replace(/^#+/, '').toLowerCase().slice(0, 64);
}

/** `#hashtags` within a text. */
export function extractHashtags(text: string): string[] {
  const tags = new Set<string>();
  for (const match of text.matchAll(/(^|\s)#([\p{L}\p{N}_\-/]+)/gu)) {
    tags.add(normalizeTag(match[2]));
  }
  return [...tags];
}
