import { PresetOverride, ThemePreset } from './tokens';

/**
 * Creates a preset by deep-merging the overrides into the base preset, in
 * order. Objects are merged; any other value, including a whole color scale
 * given as palette reference, replaces the base value.
 */
export function definePreset(
  base: ThemePreset,
  ...overrides: PresetOverride[]
): ThemePreset {
  return overrides.reduce<ThemePreset>(
    (preset, override) => merge(preset, override) as ThemePreset,
    base
  );
}

/** Deep-merges partial presets into one, e.g. to store or export them. */
export function mergeOverrides(...overrides: PresetOverride[]): PresetOverride {
  return overrides.reduce<PresetOverride>(
    (result, override) => merge(result, override) as PresetOverride,
    {}
  );
}

function merge(base: unknown, override: unknown): unknown {
  if (override === undefined) {
    return base;
  }
  if (!isPlainObject(base) || !isPlainObject(override)) {
    return override;
  }

  const result: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(override)) {
    result[key] = merge(base[key], value);
  }
  return result;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
