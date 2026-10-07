/**
 * - `PAGE`: a vertical page mixing rich text, handwriting, images, audio and files
 * - `CANVAS`: an infinite, freely arranged canvas
 * - `RESEARCH`: a collection of sources (links, quotes, screenshots, PDFs) plus a synthesis
 * - `PDF`: an imported PDF with annotations and side notes
 */
export type NoteType = 'PAGE' | 'CANVAS' | 'RESEARCH' | 'PDF';

export const NOTE_TYPES: readonly NoteType[] = [
  'PAGE',
  'CANVAS',
  'RESEARCH',
  'PDF',
];
