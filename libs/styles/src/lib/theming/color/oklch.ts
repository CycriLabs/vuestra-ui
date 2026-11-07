/** OKLCH color math: conversion to sRGB, gamut checks and formatting. */

export interface Oklch {
  /** Lightness, 0–1. */
  readonly l: number;
  /** Chroma, 0 to about 0.4. */
  readonly c: number;
  /** Hue angle in degrees. */
  readonly h: number;
}

export type Rgb = readonly [number, number, number];

function toLinearRgb({ l, c, h }: Oklch): Rgb {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;
  const [l3, m3, s3] = [l_ ** 3, m_ ** 3, s_ ** 3];
  return [
    4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
    -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
    -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
  ];
}

function encode(value: number): number {
  const v = Math.min(1, Math.max(0, value));
  return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
}

/** Gamma-encoded sRGB channels, 0–1, clipped to the gamut. */
export function toSrgb(color: Oklch): Rgb {
  const [r, g, b] = toLinearRgb(color);
  return [encode(r), encode(g), encode(b)];
}

export function inSrgbGamut(color: Oklch, epsilon = 1e-4): boolean {
  return toLinearRgb(color).every(v => v >= -epsilon && v <= 1 + epsilon);
}

/** The highest chroma at this lightness and hue that sRGB can show. */
export function maxChroma(l: number, h: number): number {
  let low = 0;
  let high = 0.4;
  for (let i = 0; i < 30; i++) {
    const mid = (low + high) / 2;
    if (inSrgbGamut({ l, c: mid, h })) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return low;
}

/** A color with its chroma reduced into the sRGB gamut. */
export function oklch(l: number, c: number, h: number): Oklch {
  return { l, c: Math.min(c, maxChroma(l, h)), h };
}

export function formatOklch({ l, c, h }: Oklch): string {
  return `oklch(${(l * 100).toFixed(1)}% ${c.toFixed(3)} ${h.toFixed(1)})`;
}
