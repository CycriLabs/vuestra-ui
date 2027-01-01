import { InputSignal, OutputEmitterRef, Type } from '@angular/core';

/** Settings of a widget, stored with it. Only the widget knows its content. */
export type WidgetConfig = Record<string, unknown>;

/**
 * The component of a widget. It is self-contained: it loads its own data,
 * brings its own texts and has its own loading, empty and error state. The
 * dashboard adds the frame with icon and title.
 */
export interface Widget {
  /** The stored settings. They can be outdated, so check them when reading. */
  readonly config: InputSignal<WidgetConfig>;
}

/**
 * The component to change the settings of a widget, shown in a dialog of the
 * dashboard. It brings its own texts and its own loading and error state.
 */
export interface WidgetSettings {
  /** The current settings. They can be outdated, like those of the widget. */
  readonly config: InputSignal<WidgetConfig>;
  /**
   * The new settings, which must be complete: the dialog can be confirmed
   * after the first ones.
   */
  readonly configChange: OutputEmitterRef<WidgetConfig>;
}

/** The frame around a widget, for widgets to inject. */
export abstract class WidgetFrame {
  /** Lets the user change the settings, turning on the edit mode if needed. */
  abstract openSettings(): void;
}

/** Size in columns (of 12) and rows of the grid. */
export interface WidgetSize {
  readonly w: number;
  readonly h: number;
}

/**
 * Translation scope of a widget. Its name must differ from the scopes of the
 * pages, because the first loaded file of a scope wins.
 */
export interface WidgetI18n {
  readonly scope: string;
  readonly load: (lang: string) => Promise<Record<string, unknown>>;
}

/**
 * Describes a widget a dashboard can show. All definitions are loaded with the
 * dashboard, so they must not import the components except in `load` and
 * `loadSettings`.
 */
export interface WidgetDefinition {
  /** Stored with each widget, so it is unique and never changes. */
  readonly type: string;
  /** Translation key of the title, within the scope of `i18n`. */
  readonly title: string;
  readonly i18n: WidgetI18n;
  readonly icon: string;
  readonly size: WidgetSize;
  readonly minSize: WidgetSize;
  /** Settings of a new widget. */
  readonly config: WidgetConfig;
  /** Loads the component with a dynamic `import()`. */
  readonly load: () => Promise<Type<Widget>>;
  /**
   * Loads the component for the settings with a dynamic `import()`. Left out
   * for a widget without settings.
   */
  readonly loadSettings?: () => Promise<Type<WidgetSettings>>;
}
