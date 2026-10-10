import { NoteDto } from '@eam-js/notes/api';
import { formatDuration } from '@eam-js/components/audio';
import { strokesToSvg } from '@eam-js/components/ink';
import {
  CanvasBody,
  PageBlock,
  PageBody,
  PdfBody,
  ResearchBody,
} from '../model/note-body-format';
import { escapeHtml } from '../model/capture';
import { displayName } from '../model/display-name';
import { normalizeQuillHtml } from './html-convert';

/** Resolves an asset to a data URL (or `null` if unavailable). */
export type AssetResolver = (assetId: string) => Promise<string | null>;
/** Title of a linked note. */
export type TitleResolver = (noteId: string) => string;

const INK_WIDTH = 720;

export const EXPORT_STYLES = `
  body { font-family: Inter, system-ui, -apple-system, sans-serif; color: #111;
    max-width: 760px; margin: 2.5rem auto; padding: 0 1.25rem; line-height: 1.6; }
  h1.note-title { font-size: 2rem; margin-bottom: 0.25rem; }
  .meta { color: #666; font-size: 0.85rem; margin-bottom: 2rem; }
  .tag { color: #2563eb; margin-right: 0.5rem; }
  blockquote { border-left: 3px solid #ddd; margin: 0.75rem 0; padding-left: 0.9rem; color: #444; }
  pre { background: #f4f4f5; padding: 0.75rem; border-radius: 6px; white-space: pre-wrap; }
  ul.checklist { list-style: none; padding-left: 0.25rem; }
  ul.checklist li::before { content: '☐ '; }
  ul.checklist li[data-checked='true']::before { content: '☑ '; }
  figure { margin: 1rem 0; text-align: center; }
  figure img, img { max-width: 100%; }
  figcaption { color: #666; font-size: 0.85rem; }
  .ink svg { width: 100%; height: auto; }
  .card { border: 1px solid #e4e4e7; border-radius: 10px; padding: 0.75rem 1rem; margin: 0.75rem 0; }
  .muted { color: #666; font-size: 0.85rem; }
  a.note-link { color: #2563eb; text-decoration: none; }
  @media print { body { margin: 0 auto; } .card, figure, .ink { break-inside: avoid; } }
`;

export function htmlDocument(title: string, body: string): string {
  return (
    `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>` +
    `<style>${EXPORT_STYLES}</style></head><body>${body}</body></html>`
  );
}

function header(note: NoteDto): string {
  const tags = (note.tags ?? [])
    .map(tag => `<span class="tag">#${escapeHtml(tag)}</span>`)
    .join('');
  const updated = note.updated ? new Date(note.updated).toLocaleString() : '';
  return (
    `<h1 class="note-title">${escapeHtml(displayName(note.name) || 'Untitled')}</h1>` +
    `<div class="meta">${updated}${tags ? ` · ${tags}` : ''}</div>`
  );
}

async function renderBlock(
  block: PageBlock,
  assets: AssetResolver,
  titles: TitleResolver
): Promise<string> {
  switch (block.type) {
    case 'text':
      return normalizeQuillHtml(block.html);
    case 'ink': {
      const svg = strokesToSvg(block.strokes, {
        width: INK_WIDTH,
        height: block.height,
      });
      return `<div class="ink">${svg}</div>`;
    }
    case 'image': {
      const src = await assets(block.assetId);
      const caption = block.caption
        ? `<figcaption>${escapeHtml(block.caption)}</figcaption>`
        : '';
      return src
        ? `<figure><img alt="${escapeHtml(block.caption)}" src="${src}" style="width:${block.width}%">${caption}</figure>`
        : '';
    }
    case 'audio': {
      const markers = block.markers
        .map(m => `<li>${formatDuration(m.time)} – ${escapeHtml(m.label)}</li>`)
        .join('');
      return (
        `<div class="card">🎙 <strong>${escapeHtml(block.title)}</strong>` +
        ` <span class="muted">${formatDuration(block.duration)}</span>` +
        (markers ? `<ul>${markers}</ul>` : '') +
        `</div>`
      );
    }
    case 'file':
      return `<div class="card">📎 ${escapeHtml(block.fileName)}</div>`;
    case 'note-ref':
      return `<div class="card">→ <a class="note-link" data-note-link="${block.noteLink}">${escapeHtml(titles(block.noteLink) || 'Note')}</a></div>`;
  }
}

async function renderResearch(
  body: ResearchBody,
  content: string,
  assets: AssetResolver
): Promise<string> {
  const parts: string[] = [];
  if (body.question) {
    parts.push(`<p><em>${escapeHtml(body.question)}</em></p>`);
  }
  if (content) {
    parts.push(`<h2>Synthesis</h2>${normalizeQuillHtml(content)}`);
  }
  if (body.items.length) {
    parts.push('<h2>Sources</h2>');
  }
  for (const item of body.items) {
    const title = item.url
      ? `<a href="${escapeHtml(item.url)}">${escapeHtml(item.title || item.url)}</a>`
      : escapeHtml(item.title || item.fileName || '');
    const image =
      item.kind === 'image' && item.assetId ? await assets(item.assetId) : null;
    parts.push(
      `<div class="card"><strong>${title}</strong>` +
        (item.text ? `<blockquote>${escapeHtml(item.text)}</blockquote>` : '') +
        (image ? `<img alt="" src="${image}">` : '') +
        (item.comment ? `<p>${escapeHtml(item.comment)}</p>` : '') +
        (item.citation
          ? `<div class="muted">${escapeHtml(item.citation)}</div>`
          : '') +
        (item.tags.length
          ? `<div class="muted">${item.tags.map(t => `#${escapeHtml(t)}`).join(' ')}</div>`
          : '') +
        `</div>`
    );
  }
  return parts.join('');
}

function renderPdfNotes(body: PdfBody, content: string): string {
  const parts = [`<p class="muted">📄 ${escapeHtml(body.fileName)}</p>`];
  if (content) {
    parts.push(normalizeQuillHtml(content));
  }
  const highlights = Object.entries(body.pages)
    .sort(([a], [b]) => Number(a) - Number(b))
    .flatMap(([page, annotations]) =>
      annotations.highlights.map(
        h =>
          `<blockquote>${escapeHtml(h.text)}<br><span class="muted">p. ${page}${
            h.comment ? ` — ${escapeHtml(h.comment)}` : ''
          }</span></blockquote>`
      )
    );
  if (highlights.length) {
    parts.push('<h2>Highlights</h2>', ...highlights);
  }
  return parts.join('');
}

/**
 * The note as an HTML fragment (title, metadata and content). Canvas notes
 * are passed in as a ready SVG since rendering them needs the canvas module.
 */
export async function renderNoteHtml(
  note: NoteDto,
  body: PageBody | CanvasBody | ResearchBody | PdfBody | null,
  assets: AssetResolver,
  titles: TitleResolver,
  canvasSvg?: string
): Promise<string> {
  let content: string;
  switch (body?.kind) {
    case 'page':
      content = (
        await Promise.all(body.blocks.map(b => renderBlock(b, assets, titles)))
      ).join('');
      break;
    case 'canvas':
      content = `<div class="ink">${canvasSvg ?? ''}</div>`;
      break;
    case 'research':
      content = await renderResearch(body, note.content ?? '', assets);
      break;
    case 'pdf':
      content = renderPdfNotes(body, note.content ?? '');
      break;
    default:
      content = normalizeQuillHtml(note.content ?? '');
  }
  return header(note) + content;
}
