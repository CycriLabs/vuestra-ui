import { Oklch, Rgb, toSrgb } from './oklch';

/**
 * APCA lightness contrast (APCA-W3 0.0.98G) of text on a background.
 * Positive for dark text on a light background, negative for light text on
 * a dark one; |Lc| 75 suits body text, 60 large or secondary text.
 */
export function apcaContrast(text: Oklch, background: Oklch): number {
  const y = (rgb: Rgb) =>
    0.2126729 * rgb[0] ** 2.4 +
    0.7151522 * rgb[1] ** 2.4 +
    0.072175 * rgb[2] ** 2.4;
  const clamp = (value: number) =>
    value < 0.022 ? value + (0.022 - value) ** 1.414 : value;
  const yText = clamp(y(toSrgb(text)));
  const yBackground = clamp(y(toSrgb(background)));

  if (Math.abs(yBackground - yText) < 0.0005) {
    return 0;
  }
  if (yBackground > yText) {
    const s = (yBackground ** 0.56 - yText ** 0.57) * 1.14;
    return s < 0.1 ? 0 : (s - 0.027) * 100;
  }
  const s = (yBackground ** 0.65 - yText ** 0.62) * 1.14;
  return s > -0.1 ? 0 : (s + 0.027) * 100;
}

function luminance(color: Oklch): number {
  const linear = (v: number) =>
    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  const [r, g, b] = toSrgb(color);
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** WCAG 2 contrast ratio, 1–21; text needs 4.5, UI parts 3. */
export function wcagContrast(a: Oklch, b: Oklch): number {
  const [la, lb] = [luminance(a), luminance(b)];
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
