import { strokesToSvgPaths } from '../ink/ink-render';
import { CanvasDocument, CanvasItem, CanvasTextItem } from './canvas-types';
import { exportBackground } from './canvas-colors';
import { contentBounds } from './canvas-geometry';

const PADDING = 32;
const TEXT_PADDING = 8;
const LINE_HEIGHT = 1.4;
/** Rough average glyph width relative to the font size, used for wrapping. */
const GLYPH_WIDTH = 0.55;

export interface CanvasSvgOptions {
  resolveAsset?: (assetId: string) => Promise<string>;
  /** Title of a link item, resolved from its reference. */
  linkTitle?: (ref: string) => string;
}

/**
 * Renders the whole canvas into a standalone SVG on a white background, e.g.
 * for SVG/PNG export. Images are embedded as data URLs when they can be
 * resolved. Text is rendered as `<text>` (not `foreignObject`) so the SVG can
 * be drawn onto a canvas without tainting it.
 */
export async function canvasToSvg(
  body: CanvasDocument,
  options: CanvasSvgOptions = {}
): Promise<string> {
  const bounds = contentBounds(body) ?? { x: 0, y: 0, w: 800, h: 600 };
  const x = bounds.x - PADDING;
  const y = bounds.y - PADDING;
  const w = bounds.w + 2 * PADDING;
  const h = bounds.h + 2 * PADDING;

  const items = await Promise.all(
    body.items.map(item => renderItem(item, options))
  );

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" ` +
    `width="${Math.ceil(w)}" height="${Math.ceil(h)}" ` +
    `font-family="Inter, system-ui, sans-serif">` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffffff"/>` +
    items.join('') +
    strokesToSvgPaths(body.strokes, '#111111') +
    `</svg>`
  );
}

async function renderItem(
  item: CanvasItem,
  options: CanvasSvgOptions
): Promise<string> {
  switch (item.type) {
    case 'text':
      return renderText(item);
    case 'image': {
      const href = await toDataUrl(item.assetId, options.resolveAsset);
      if (!href) {
        return `<rect x="${item.x}" y="${item.y}" width="${item.w}" height="${item.h}" fill="#f1f5f9" stroke="#cbd5e1"/>`;
      }
      return `<image x="${item.x}" y="${item.y}" width="${item.w}" height="${item.h}" href="${href}" preserveAspectRatio="xMidYMid meet"/>`;
    }
    case 'link': {
      const title = options.linkTitle?.(item.ref) ?? '';
      return (
        `<rect x="${item.x}" y="${item.y}" width="${item.w}" height="${item.h}" rx="8" fill="#ffffff" stroke="#cbd5e1"/>` +
        `<text x="${item.x + 12}" y="${item.y + item.h / 2}" dominant-baseline="middle" font-size="14" fill="#111111">` +
        `${escapeXml(title)}</text>`
      );
    }
  }
}

function renderText(item: CanvasTextItem): string {
  const background = exportBackground(item.color);
  const pad = background ? TEXT_PADDING : 2;
  const card = background
    ? `<rect x="${item.x}" y="${item.y}" width="${item.w}" height="${item.h}" rx="8" fill="${background}"/>`
    : '';
  const lines = wrapText(item.text, item.w - 2 * pad, item.fontSize);
  const lineHeight = item.fontSize * LINE_HEIGHT;
  const tspans = lines
    .map(
      (line, i) =>
        `<tspan x="${item.x + pad}" y="${item.y + pad + item.fontSize + i * lineHeight}">${escapeXml(line)}</tspan>`
    )
    .join('');
  return `${card}<text font-size="${item.fontSize}" fill="#111111">${tspans}</text>`;
}

/** Greedy word wrap based on an estimated glyph width. */
export function wrapText(
  text: string,
  width: number,
  fontSize: number
): string[] {
  const maxChars = Math.max(1, Math.floor(width / (fontSize * GLYPH_WIDTH)));
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const word of paragraph.split(' ')) {
      const candidate = line ? `${line} ${word}` : word;
      if (candidate.length > maxChars && line) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    }
    lines.push(line);
  }
  return lines;
}

export function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function toDataUrl(
  assetId: string,
  resolveAsset?: (assetId: string) => Promise<string>
): Promise<string | null> {
  if (!resolveAsset) {
    return null;
  }
  try {
    const url = await resolveAsset(assetId);
    if (url.startsWith('data:')) {
      return url;
    }
    const blob = await (await fetch(url)).blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}
