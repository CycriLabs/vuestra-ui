import { computed, effect, Service, signal } from '@angular/core';
import { InkPen } from './ink-types';

/**
 * - `pen`/`highlighter`: draw
 * - `eraser`: remove whole strokes
 * - `select`: interact with the content below the ink (text, PDF text, items)
 * - `hand`: pan (infinite canvas only)
 * - `text`: place text (infinite canvas and PDF annotator)
 */
export type InkTool =
  | 'pen'
  | 'highlighter'
  | 'eraser'
  | 'select'
  | 'hand'
  | 'text';

export interface PenSettings {
  color: string;
  width: number;
}

/**
 * - `auto`: once a stylus was used, fingers scroll instead of drawing
 * - `on`: fingers never draw
 * - `off`: fingers always draw
 */
export type StylusMode = 'auto' | 'on' | 'off';

export const INK_COLORS = [
  'currentColor',
  '#2563eb',
  '#dc2626',
  '#16a34a',
  '#9333ea',
  '#ea580c',
];

export const HIGHLIGHTER_COLORS = [
  '#facc15',
  '#4ade80',
  '#60a5fa',
  '#f472b6',
  '#fb923c',
];

export const PEN_WIDTHS = [1.5, 2.5, 4, 7];
export const HIGHLIGHTER_WIDTHS = [10, 16, 24];

interface StoredPreferences {
  pen: PenSettings;
  highlighter: PenSettings;
  stylusMode: StylusMode;
}

const STORAGE_KEY = 'vuestra-ink';

const DEFAULTS: StoredPreferences = {
  pen: { color: 'currentColor', width: 2.5 },
  highlighter: { color: '#facc15', width: 16 },
  stylusMode: 'auto',
};

/**
 * Pen settings and stylus handling shared by all ink surfaces, remembered
 * across sessions.
 */
@Service()
export class InkPreferences {
  readonly pen = signal<PenSettings>(DEFAULTS.pen);
  readonly highlighter = signal<PenSettings>(DEFAULTS.highlighter);
  readonly stylusMode = signal<StylusMode>(DEFAULTS.stylusMode);
  /** Whether a stylus has been used in this session. */
  readonly stylusDetected = signal(false);

  /** Whether touch input should scroll/pan instead of drawing. */
  readonly fingersPan = computed(() => {
    const mode = this.stylusMode();
    return mode === 'on' || (mode === 'auto' && this.stylusDetected());
  });

  constructor() {
    const stored = load();
    this.pen.set(stored.pen);
    this.highlighter.set(stored.highlighter);
    this.stylusMode.set(stored.stylusMode);

    effect(() => {
      save({
        pen: this.pen(),
        highlighter: this.highlighter(),
        stylusMode: this.stylusMode(),
      });
    });
  }

  settingsFor(pen: InkPen): PenSettings {
    return pen === 'highlighter' ? this.highlighter() : this.pen();
  }

  update(pen: InkPen, settings: Partial<PenSettings>) {
    const target = pen === 'highlighter' ? this.highlighter : this.pen;
    target.update(current => ({ ...current, ...settings }));
  }
}

function load(): StoredPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

function save(preferences: StoredPreferences) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    // storage may be unavailable (private mode); preferences are optional
  }
}
