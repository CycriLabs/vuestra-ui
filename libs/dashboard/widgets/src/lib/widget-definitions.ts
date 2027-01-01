import {
  EnvironmentProviders,
  InjectionToken,
  makeEnvironmentProviders,
} from '@angular/core';
import { WidgetDefinition } from './widget-definition';

/** The widgets that can be added to a dashboard, in the order of the menu. */
export const WIDGET_DEFINITIONS = new InjectionToken<
  readonly WidgetDefinition[]
>('WIDGET_DEFINITIONS', { factory: () => [] });

/** The widgets of a newly created dashboard, from top to bottom. */
export const DEFAULT_WIDGETS = new InjectionToken<readonly WidgetDefinition[]>(
  'DEFAULT_WIDGETS',
  { factory: () => [] }
);

/**
 * Registers the widgets of the app.
 *
 * @param definitions all widgets that can be added
 * @param defaults the widgets a new dashboard starts with
 */
export function provideWidgets(
  definitions: readonly WidgetDefinition[],
  defaults: readonly WidgetDefinition[] = []
): EnvironmentProviders {
  const types = new Set(definitions.map(({ type }) => type));
  if (types.size !== definitions.length) {
    throw new Error('The types of the registered widgets must be unique.');
  }

  return makeEnvironmentProviders([
    { provide: WIDGET_DEFINITIONS, useValue: definitions },
    { provide: DEFAULT_WIDGETS, useValue: defaults },
  ]);
}
