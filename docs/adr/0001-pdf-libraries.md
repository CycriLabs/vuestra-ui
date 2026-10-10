# ADR 0001: pdfjs-dist for viewing, pdf-lib for writing

- Status: accepted
- Date: 2026-10-10

## Context

`pdf-editor` (2025-09) already renders PDFs with `pdfjs-dist`. The PDF annotator
(`libs/components/src/lib/pdf-annotator`) also has to save highlights, ink strokes
and text notes back into a PDF file, so users can download an annotated copy that
opens in any PDF reader.

## Decision

We use two libraries, each for the job it is built for:

|                  | `pdfjs-dist` (Mozilla PDF.js)                                                                                 | `pdf-lib`                                                                               |
| ---------------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Purpose          | Parse and **display** existing PDFs                                                                           | **Create and modify** PDF files                                                         |
| Used for         | Page and thumbnail canvases, text layer for selection, text extraction for search                             | `exportAnnotatedPdf`: draws highlights, strokes and notes into a copy of the source PDF |
| Can render?      | Yes, to canvas, in a web worker                                                                               | No                                                                                      |
| Can write a PDF? | No, apart from its own viewer's editor tools                                                                  | Yes: vector paths, standard fonts, `save()`                                             |
| Runtime          | Main thread plus `pdf.worker.min.mjs`, which each app copies as an asset (see the `assets` in `project.json`) | Pure JS, main thread, no worker                                                         |
| Used in          | `pdf-document.ts`, `pdf-page-renderer.ts`, `pdf-page.ts`, `pdf-thumbnails.ts`, `pdf-editor.ts`                | `pdf-export.ts` only                                                                    |

Annotations are kept in our own JSON model (`PdfPageAnnotations`, in PDF points)
and stored by the host. They are drawn on top of the PDF.js canvas while
editing. pdf-lib is used only when exporting, and the source PDF is never
changed.

## Alternatives considered

- **PDF.js only:** PDF.js can save its own annotation editors (`annotationStorage`
  / `saveDocument`), but only for the editors in its viewer UI. Our tools,
  JSON model and Angular components would have to follow that viewer.
- **pdf-lib only:** pdf-lib cannot render pages or extract text, so it cannot
  replace PDF.js.
- **Commercial SDKs (e.g. Nutrient/PSPDFKit, Apryse):** these do viewing and
  editing in one package, but cost licence fees and are much larger. That isn't
  justified for annotating notes.

## Consequences

- PDF.js and pdf-lib each parse the PDF separately. Only export pays for the
  second parse, and it is done on demand.
- The coordinate mapping between PDF.js display space and PDF user space
  (`displayTransform` in `pdf-export.ts`) must handle page rotation and crop boxes.
  `pdf-export.spec.ts` covers all four rotations.
- Annotations are drawn into the page content, not written as PDF annotation
  objects. Other readers show them but can't edit them, and highlight comments
  are left out of the export.
- pdf-lib's last release (1.17.1) is from 2021. It is stable and covers what
  export needs. If it becomes a problem, the maintained fork
  `@cantoo/pdf-lib` has the same API.
